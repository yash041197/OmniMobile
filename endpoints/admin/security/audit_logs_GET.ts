import { db } from "../../../helpers/db";
import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { OutputType, schema } from "./audit_logs_GET.schema";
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

    // Fetch login attempts as one type of audit log
    const loginAttemptsQuery = db
      .selectFrom("loginAttempts")
      .innerJoin("users", "users.email", "loginAttempts.email")
      .select([
        "loginAttempts.id",
        "loginAttempts.attemptedAt as timestamp",
        "users.id as userId",
        "users.email",
        "users.displayName",
        sql<string>`CASE WHEN "login_attempts"."success" = true THEN 'LOGIN_SUCCESS' ELSE 'LOGIN_FAILURE' END`.as(
          "action"
        ),
        sql<string>`'Login attempt for user ' || "users"."email"`.as(
          "description"
        ),
        sql<string | null>`null`.as("ipAddress"), // IP address not stored in schema
        sql<string | null>`null`.as("userAgent"), // User agent not stored in schema
      ]);

    const [logs, totalResult] = await Promise.all([
      loginAttemptsQuery
        .orderBy("timestamp", "desc")
        .limit(limit)
        .offset(offset)
        .execute(),
      db
        .selectFrom("loginAttempts")
        .select((eb) => eb.fn.countAll().as("count"))
        .executeTakeFirstOrThrow(),
    ]);

    const total = Number(totalResult.count);

    // Filter out logs with null timestamps and provide a fallback
    const validLogs = logs.filter(log => log.timestamp !== null).map(log => ({
      ...log,
      timestamp: log.timestamp as Date, // Safe cast since we filtered out nulls
    }));

    const response: OutputType = {
      logs: validLogs,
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
    console.error("Error fetching audit logs:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An internal server error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}