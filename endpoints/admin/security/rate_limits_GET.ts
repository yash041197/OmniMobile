import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { OutputType } from "./rate_limits_GET.schema";
import superjson from "superjson";

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });

    // In a real-world serverless environment, rate limit state would be stored
    // in a distributed cache like Redis or a specialized service like Upstash.
    // Since we don't have that, this endpoint returns a static representation
    // of the configured limits and notes that real-time data is unavailable.
    const response: OutputType = {
      rateLimitStatus: {
        notes:
          "This is a static representation of configured rate limits. Real-time monitoring requires an external service (e.g., Redis, Upstash) to track request counts, which is not implemented in the current environment.",
        configs: [
          {
            scope: "User API (Authenticated)",
            limit: "1000 requests per 15 minutes",
            description:
              "Applies to authenticated users accessing general API endpoints.",
          },
          {
            scope: "IP Address (Unauthenticated)",
            limit: "100 requests per 15 minutes",
            description:
              "Applies to unauthenticated requests from a single IP, primarily for login/registration endpoints.",
          },
          {
            scope: "Login Attempts (by email)",
            limit: "5 attempts per 1 minute",
            description:
              "A stricter limit to prevent brute-force attacks on user accounts.",
          },
        ],
      },
      violations: {
        notes:
          "Violation tracking is not available. This would be monitored via external logging and alerting tools (e.g., Datadog, Sentry).",
        recentViolations: [],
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
    console.error("Error fetching rate limits:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An internal server error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}