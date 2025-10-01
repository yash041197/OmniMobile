import { db } from "../../../helpers/db";
import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { OutputType } from "./alerts_GET.schema";
import superjson from "superjson";

const PERMANENT_LOCKOUT_THRESHOLD = 10;
const PERMANENT_LOCKOUT_WINDOW_HOURS = 24;

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });

    const windowStart = new Date(
      Date.now() - PERMANENT_LOCKOUT_WINDOW_HOURS * 60 * 60 * 1000
    );

    // Failed login attempts in the last 24 hours
    const failedLoginsPromise = db
      .selectFrom("loginAttempts")
      .select(["email", "attemptedAt"])
      .where("success", "=", false)
      .where("attemptedAt", ">=", windowStart)
      .orderBy("attemptedAt", "desc")
      .limit(50) // Limit to recent 50 for performance
      .execute();

    // Account lockout events
    const lockedAccountsPromise = db
      .selectFrom("loginAttempts")
      .select(["email", db.fn.countAll<string>().as("failed_attempts")])
      .where("success", "=", false)
      .where("attemptedAt", ">=", windowStart)
      .groupBy("email")
      .having(db.fn.countAll(), ">=", PERMANENT_LOCKOUT_THRESHOLD)
      .execute();

    // Suspicious activity patterns (e.g., multiple failed logins from one email)
    const suspiciousActivityPromise = db
      .selectFrom("loginAttempts")
      .select(["email", db.fn.countAll<string>().as("count")])
      .where("success", "=", false)
      .where("attemptedAt", ">=", windowStart)
      .groupBy("email")
      .orderBy("count", "desc")
      .limit(10)
      .execute();

    const [failedLogins, lockedAccounts, suspiciousActivity] =
      await Promise.all([
        failedLoginsPromise,
        lockedAccountsPromise,
        suspiciousActivityPromise,
      ]);

    const response: OutputType = {
      failedLoginAttempts: failedLogins.map((attempt) => ({
        email: attempt.email,
        timestamp: attempt.attemptedAt as Date,
      })),
      accountLockoutEvents: lockedAccounts.map((account) => ({
        email: account.email,
        failedAttempts: parseInt(account.failed_attempts, 10),
      })),
      suspiciousActivityPatterns: suspiciousActivity.map((activity) => ({
        pattern: `High number of failed logins for email: ${activity.email}`,
        count: parseInt(activity.count, 10),
      })),
      rateLimitViolations: {
        count: 0,
        notes: "Requires application-level rate limiting and logging to track.",
      },
      ipBasedAlerts: {
        count: 0,
        notes: "Requires IP address logging and analysis, which is not currently implemented.",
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
    console.error("Error fetching security alerts:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An internal server error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}