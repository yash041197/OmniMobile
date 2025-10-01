import { db } from "../../helpers/db";
import { authorize, NotAuthorizedError } from "../../helpers/authorize";
import { NotAuthenticatedError } from "../../helpers/getSetServerSession";
import { schema, OutputType } from "./users_GET.schema";
import superjson from "superjson";
import { z } from "zod";

const PERMANENT_LOCKOUT_THRESHOLD = 10;
const PERMANENT_LOCKOUT_WINDOW_HOURS = 24;

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });

    const url = new URL(request.url);
    const queryParams = Object.fromEntries(url.searchParams.entries());
    const {
      page = 1,
      pageSize = 20,
      role,
      status,
      search,
    } = schema.parse(queryParams);

    const offset = (page - 1) * pageSize;
    const windowStart = new Date(
      Date.now() - PERMANENT_LOCKOUT_WINDOW_HOURS * 60 * 60 * 1000
    );

    // Query 1: Get all users with basic info and subscription data
    let usersQuery = db
      .selectFrom("users")
      .leftJoin("userProfiles", "userProfiles.userId", "users.id")
      .select([
        "users.id",
        "users.email",
        "users.displayName", 
        "users.role",
        "users.createdAt",
        "users.updatedAt",
        "users.avatarUrl",
        "users.waitingListStatus",
        "userProfiles.subscriptionPlan",
        "userProfiles.subscriptionStatus",
      ]);

    // Apply search filter
    if (search) {
      usersQuery = usersQuery.where((eb) =>
        eb.or([
          eb("users.email", "ilike", `%${search}%`),
          eb("users.displayName", "ilike", `%${search}%`),
        ])
      );
    }

    // Apply role filter
    if (role) {
      usersQuery = usersQuery.where("users.role", "=", role);
    }

    const allUsers = await usersQuery
      .orderBy("users.createdAt", "desc")
      .execute();

    // Query 2: Get session data for last login info
    const sessionData = await db
      .selectFrom("sessions")
      .select([
        "sessions.userId",
        db.fn.max("sessions.lastAccessed").as("lastLogin"),
      ])
      .groupBy("sessions.userId")
      .execute();

    // Query 3: Get failed login attempt counts
    const failedAttempts = await db
      .selectFrom("loginAttempts")
      .select([
        "loginAttempts.email",
        db.fn.countAll<string>().as("failedAttemptsCount"),
      ])
      .where("loginAttempts.success", "=", false)
      .where("loginAttempts.attemptedAt", ">=", windowStart)
      .groupBy("loginAttempts.email")
      .execute();

    // Create lookup maps for efficient combining
    const sessionMap = new Map<number, Date | null>();
    sessionData.forEach(session => {
      sessionMap.set(session.userId, session.lastLogin ? new Date(session.lastLogin) : null);
    });

    const failedAttemptsMap = new Map<string, number>();
    failedAttempts.forEach(attempt => {
      failedAttemptsMap.set(attempt.email, parseInt(attempt.failedAttemptsCount, 10));
    });

    // Combine results in memory and determine status
    const usersWithStatus = allUsers.map(user => {
      const lastLogin = sessionMap.get(user.id) || null;
      const failedAttemptsCount = failedAttemptsMap.get(user.email) || 0;
      
      // Determine status
      let userStatus: "active" | "inactive" | "locked";
      if (failedAttemptsCount >= PERMANENT_LOCKOUT_THRESHOLD) {
        userStatus = "locked";
      } else if (lastLogin) {
        userStatus = "active";
      } else {
        userStatus = "inactive";
      }

      return {
        ...user,
        lastLogin,
        failedAttemptsCount,
        status: userStatus,
      };
    });

    // Apply status filter if provided
    const filteredUsers = status 
      ? usersWithStatus.filter(user => user.status === status)
      : usersWithStatus;

    // Apply pagination
    const paginatedUsers = filteredUsers.slice(offset, offset + pageSize);
    const totalUsers = filteredUsers.length;
    const totalPages = Math.ceil(totalUsers / pageSize);

    const response: OutputType = {
      users: paginatedUsers.map(user => ({
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        avatarUrl: user.avatarUrl,
        waitingListStatus: user.waitingListStatus,
        subscriptionPlan: user.subscriptionPlan,
        subscriptionStatus: user.subscriptionStatus,
        status: user.status,
        lastLogin: user.lastLogin,
        failedAttemptsCount: user.failedAttemptsCount,
      })),
      pagination: {
        page,
        pageSize,
        totalUsers,
        totalPages,
      },
    };

    return new Response(superjson.stringify(response), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(superjson.stringify({ error: "Invalid query parameters.", details: error.errors }), { status: 400 });
    }
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 401 });
    }
    if (error instanceof NotAuthorizedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 403 });
    }
    console.error("Error fetching users:", error);
    const errorMessage = error instanceof Error ? error.message : "An internal server error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), { status: 500 });
  }
}