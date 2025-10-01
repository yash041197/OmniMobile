import { db } from "../../../helpers/db";
import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { OutputType, schema } from "./management_GET.schema";
import superjson from "superjson";
import { sql } from "kysely";

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });

    const url = new URL(request.url);
    const { limit, offset } = schema.parse({
      limit: url.searchParams.get("limit") ?? undefined,
      offset: url.searchParams.get("offset") ?? undefined,
    });

    const sessionsQuery = db
      .selectFrom("sessions")
      .innerJoin("users", "users.id", "sessions.userId")
      .where("sessions.expiresAt", ">", new Date())
      .select([
        "sessions.id as sessionId",
        "sessions.userId",
        "users.email",
        "users.displayName",
        "sessions.createdAt",
        "sessions.expiresAt",
        "sessions.lastAccessed",
        sql<string | null>`null`.as("deviceInfo"), // Device info not stored in schema
        sql<string | null>`null`.as("ipAddress"), // IP address not stored in schema
      ]);

    const [sessions, totalResult] = await Promise.all([
      sessionsQuery
        .orderBy("sessions.lastAccessed", "desc")
        .limit(limit)
        .offset(offset)
        .execute(),
      db
        .selectFrom("sessions")
        .where("expiresAt", ">", new Date())
        .select((eb) => eb.fn.countAll().as("count"))
        .executeTakeFirstOrThrow(),
    ]);

    const total = Number(totalResult.count);

    // Filter out sessions with null timestamps and provide defaults
    const validSessions = sessions.map(session => ({
      ...session,
      createdAt: session.createdAt || new Date(0), // Provide epoch as fallback
      lastAccessed: session.lastAccessed || new Date(0), // Provide epoch as fallback
    }));

    const response: OutputType = {
      sessions: validSessions,
      pagination: {
        total,
        limit,
        offset,
        totalPages: Math.ceil(total / limit),
        currentPage: Math.floor(offset / limit) + 1,
      },
    };

    return new Response(superjson.stringify(response), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: error.message }), {
        status: 401,
      });
    }
    if (error instanceof NotAuthorizedError) {
      return new Response(superjson.stringify({ error: error.message }), {
        status: 403,
      });
    }
    console.error("Error fetching active sessions:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An internal server error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}