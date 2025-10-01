import { authorize, NotAuthorizedError } from "../../helpers/authorize";
import { NotAuthenticatedError } from "../../helpers/getSetServerSession";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./waitlist_GET.schema";
import superjson from "superjson";
import { sql } from "kysely";
import { subDays, format } from "date-fns";

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });
      const url = new URL(request.url);
      const params = {
        limit: url.searchParams.get("limit"),
        offset: url.searchParams.get("offset"),
      };
      const { limit, offset } = schema.parse(params);

      // Metrics
      const totalSignups = await db
        .selectFrom("waitingList")
        .select(db.fn.count("id").as("count"))
        .executeTakeFirstOrThrow();

      const surveyCompletionCount = await db
        .selectFrom("waitlistSurveyResponses")
        .select(db.fn.count("id").as("count"))
        .executeTakeFirstOrThrow();

      const metrics = {
        totalSignups: Number(totalSignups.count),
        surveyCompletionCount: Number(surveyCompletionCount.count),
        surveyCompletionRate:
          Number(totalSignups.count) > 0
            ? (Number(surveyCompletionCount.count) / Number(totalSignups.count)) * 100
            : 0,
      };

      // Waitlist entries with pagination
      const waitlistQuery = db
        .selectFrom("waitingList as wl")
        .leftJoin(
          "waitlistSurveyResponses as ws",
          "ws.waitlistId",
          "wl.id"
        )
        .select([
          "wl.id",
          "wl.displayName",
          "wl.email",
          "wl.requestedAt",
          "wl.status",
          sql<boolean>`ws.id IS NOT NULL`.as("hasCompletedSurvey"),
        ])
        .orderBy("wl.requestedAt", "desc")
        .limit(limit)
        .offset(offset);

      const waitlist = await waitlistQuery.execute();
      const total = Number(totalSignups.count);

      // Analytics
      // 1. Signup Trends (last 30 days)
      const thirtyDaysAgo = subDays(new Date(), 30);
      const signupTrends = await db
        .selectFrom("waitingList")
        .select([
          sql<string>`DATE(requested_at)`.as("date"),
          sql<number>`COUNT(id)`.as("signups"),
        ])
        .where("requestedAt", ">=", thirtyDaysAgo)
        .groupBy("date")
        .orderBy("date", "asc")
        .execute();
      
      const formattedTrends = signupTrends.map(t => ({...t, date: format(new Date(t.date), 'MMM d')}));

      // 2. Feature Demand
      const featureDemand = await db
        .selectFrom(
          db
            .selectFrom("waitlistSurveyResponses")
            .select(sql<string>`unnest(excited_features)`.as("feature"))
            .as("unnested_features")
        )
        .select(["feature"])
        .select(db.fn.countAll().as("count"))
        .groupBy("feature")
        .orderBy("count", "desc")
        .limit(5)
        .execute();

      // 3. Pricing Preference
      const pricingPreference = await db
        .selectFrom("waitlistSurveyResponses")
        .select(["pricingPreference as name"])
        .select(db.fn.countAll().as("value"))
        .groupBy("name")
        .orderBy("value", "desc")
        .execute();

      const output: OutputType = {
        metrics,
        waitlist,
        pagination: {
          total,
          limit,
          offset,
          totalPages: Math.ceil(total / limit),
          currentPage: Math.floor(offset / limit) + 1,
        },
        analytics: {
          signupTrends: formattedTrends,
          featureDemand: featureDemand.map(f => ({...f, count: Number(f.count)})),
          pricingPreference: pricingPreference.map(p => ({...p, value: Number(p.value)})),
        },
      };

      return new Response(superjson.stringify(output), {
        headers: { "Content-Type": "application/json" },
      });
  } catch (error) {
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 401 });
    }
    if (error instanceof NotAuthorizedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 403 });
    }
    console.error("Error fetching waitlist data:", error);
    if (error instanceof Error) {
      return new Response(superjson.stringify({ error: error.message }), { status: 400 });
    }
    return new Response(superjson.stringify({ error: "An unknown error occurred" }), { status: 500 });
  }
}