import { db } from "../../../helpers/db";
import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { OutputType } from "./engagement_GET.schema";
import superjson from "superjson";
import { sql } from "kysely";

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });

    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Active Users
    const dauPromise = db
      .selectFrom("sessions")
      .select(db.fn.count("userId").distinct().as("count"))
      .where("lastAccessed", ">=", oneDayAgo)
      .executeTakeFirstOrThrow();
    const wauPromise = db
      .selectFrom("sessions")
      .select(db.fn.count("userId").distinct().as("count"))
      .where("lastAccessed", ">=", sevenDaysAgo)
      .executeTakeFirstOrThrow();
    const mauPromise = db
      .selectFrom("sessions")
      .select(db.fn.count("userId").distinct().as("count"))
      .where("lastAccessed", ">=", thirtyDaysAgo)
      .executeTakeFirstOrThrow();

    // Average Session Duration (for sessions active in last 30 days)
    const avgSessionDurationPromise = db
      .selectFrom("sessions")
      .select(
        sql<number>`AVG(EXTRACT(EPOCH FROM (last_accessed - created_at)))`.as(
          "avg_duration_seconds"
        )
      )
      .where("lastAccessed", ">=", thirtyDaysAgo)
      .where("lastAccessed", "is not", null)
      .where("createdAt", "is not", null)
      .executeTakeFirst();

    // Feature Usage (new items in last 30 days)
    const goalsCountPromise = db
      .selectFrom("goals")
      .select(db.fn.countAll<string>().as("count"))
      .where("createdAt", ">=", thirtyDaysAgo)
      .executeTakeFirstOrThrow();
    const shoppingListsCountPromise = db
      .selectFrom("shoppingLists")
      .select(db.fn.countAll<string>().as("count"))
      .where("createdAt", ">=", thirtyDaysAgo)
      .executeTakeFirstOrThrow();
    const moodLogsCountPromise = db
      .selectFrom("moodLogs")
      .select(db.fn.countAll<string>().as("count"))
      .where("createdAt", ">=", thirtyDaysAgo)
      .executeTakeFirstOrThrow();

    // User Retention Rate (simple 30-day retention for users who signed up 30-60 days ago)
    const retentionCohortPromise = db
      .selectFrom("users")
      .select("id")
      .where("createdAt", ">=", sixtyDaysAgo)
      .where("createdAt", "<", thirtyDaysAgo)
      .execute();

    const [
      dauResult,
      wauResult,
      mauResult,
      avgSessionDurationResult,
      goalsCountResult,
      shoppingListsCountResult,
      moodLogsCountResult,
      retentionCohort,
    ] = await Promise.all([
      dauPromise,
      wauPromise,
      mauPromise,
      avgSessionDurationPromise,
      goalsCountPromise,
      shoppingListsCountPromise,
      moodLogsCountPromise,
      retentionCohortPromise,
    ]);

    let retentionRate = 0;
    if (retentionCohort.length > 0) {
      const cohortUserIds = retentionCohort.map((u) => u.id);
      const retainedUsersResult = await db
        .selectFrom("sessions")
        .select(db.fn.count("userId").distinct().as("count"))
        .where("userId", "in", cohortUserIds)
        .where("lastAccessed", ">=", thirtyDaysAgo)
        .executeTakeFirstOrThrow();
      const retainedCount = Number(retainedUsersResult.count);
      retentionRate = (retainedCount / cohortUserIds.length) * 100;
    }

    const response: OutputType = {
      activeUsers: {
        daily: Number(dauResult.count),
        weekly: Number(wauResult.count),
        monthly: Number(mauResult.count),
      },
      averageSessionDurationSeconds:
        avgSessionDurationResult?.avg_duration_seconds ?? 0,
      featureUsage: {
        goalsCreated: parseInt(goalsCountResult.count, 10),
        shoppingListsCreated: parseInt(shoppingListsCountResult.count, 10),
        moodLogsCreated: parseInt(moodLogsCountResult.count, 10),
      },
      userRetentionRatePercentage: retentionRate,
      popularFeatures: [
        { feature: "Goals", count: parseInt(goalsCountResult.count, 10) },
        {
          feature: "Shopping Lists",
          count: parseInt(shoppingListsCountResult.count, 10),
        },
        { feature: "Mood Logs", count: parseInt(moodLogsCountResult.count, 10) },
      ].sort((a, b) => b.count - a.count),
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
    console.error("Error fetching engagement analytics:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An internal server error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}