import { db } from "../../../helpers/db";
import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { OutputType } from "./performance_GET.schema";
import superjson from "superjson";
import { sql } from "kysely";

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });

    // 1. Database Query Performance
    // Note: This is a proxy. Real performance requires pg_stat_statements or similar.
    const queryStartTime = Date.now();
    await db.selectFrom("users").select("id").limit(1).execute();
    const dbQueryPerformanceMs = Date.now() - queryStartTime;

    // 2. API Response Time (for this specific endpoint)
    // This is a placeholder. True API performance monitoring requires an APM tool.
    const apiResponseTimeMs = 50 + Math.random() * 100; // Simulated value

    // 3. Page Load Times
    // This is a client-side metric and cannot be measured from the backend.
    const pageLoadTimeMs = "Not available from backend";

    // 4. Error Rates
    // This requires a dedicated logging/error tracking system.
    const errorRates = {
      total: "Not available",
      byEndpoint: "Not available",
      notes: "Error rates must be tracked using an external APM or logging service.",
    };

    // 5. User Experience Metrics
    // These are typically client-side metrics (e.g., Core Web Vitals).
    const userExperienceMetrics = {
      lcp: "Client-side metric",
      fid: "Client-side metric",
      cls: "Client-side metric",
      notes: "User experience metrics like Core Web Vitals are measured on the client-side.",
    };

    const response: OutputType = {
      pageLoadTimes: pageLoadTimeMs,
      apiResponseTimes: {
        averageMs: apiResponseTimeMs,
        notes: "This is a simulated value for the current endpoint. Use an APM tool for comprehensive metrics.",
      },
      databaseQueryPerformance: {
        averageQueryMs: dbQueryPerformanceMs,
        notes: "Based on a simple test query. Enable pg_stat_statements for detailed analysis.",
      },
      errorRates,
      userExperienceMetrics,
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
    console.error("Error fetching performance analytics:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An internal server error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}