import { db } from "../../../helpers/db";
import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { OutputType } from "./health_GET.schema";
import superjson from "superjson";
import { sql } from "kysely";

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });

    const startTime = Date.now();

    // 1. Database Connection Status & Response Time
    let dbStatus: "ok" | "error" = "ok";
    let dbResponseTime: number | null = null;
    let dbUptime: string | null = null;

    try {
      const dbStartTime = Date.now();
      // A simple query to check connectivity and get uptime
      const result = await sql<{
        uptime: string;
      }>`SELECT now() - pg_postmaster_start_time() as uptime;`.execute(db);
      dbResponseTime = Date.now() - dbStartTime;
      if (result.rows.length > 0) {
        dbUptime = result.rows[0].uptime;
      }
    } catch (dbError) {
      console.error("Database health check failed:", dbError);
      dbStatus = "error";
    }

    // 2. API & Server Metrics (Simulated for serverless environment)
    const apiResponseTime = Date.now() - startTime;
    const serverUptime = dbUptime; // Using DB uptime as a proxy for service availability
    const errorRate = "Not available"; // This should be monitored via external logging/APM tools
    const memoryUsage = "Not available"; // Not applicable/accessible in this serverless environment

    const response: OutputType = {
      database: {
        status: dbStatus,
        responseTimeMs: dbResponseTime,
        uptime: dbUptime,
      },
      api: {
        status: "ok",
        responseTimeMs: apiResponseTime,
        errorRate,
      },
      server: {
        uptime: serverUptime,
        memoryUsage,
        notes:
          "Error rates and memory usage should be monitored via external APM and logging tools. Server uptime is based on database availability.",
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
    console.error("Error fetching system health:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An internal server error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}