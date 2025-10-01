import { db } from "../../helpers/db";
import { authorize, NotAuthorizedError } from "../../helpers/authorize";
import { NotAuthenticatedError } from "../../helpers/getSetServerSession";
import { OutputType } from "./stats_GET.schema";
import superjson from "superjson";
import { sql } from "kysely";

const PERMANENT_LOCKOUT_THRESHOLD = 10;
const PERMANENT_LOCKOUT_WINDOW_HOURS = 24;

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });

    const windowStart = new Date(
      Date.now() - PERMANENT_LOCKOUT_WINDOW_HOURS * 60 * 60 * 1000
    );

    // Total Users
    const totalUsersPromise = db.selectFrom('users')
      .select(db.fn.countAll<string>().as('count'))
      .executeTakeFirstOrThrow();

    // Role Counts
    const roleCountsPromise = db.selectFrom('users')
      .select(['role', db.fn.countAll<string>().as('count')])
      .groupBy('role')
      .execute();

    // Status Counts
    const statusCountsPromise = db.selectFrom('users as u')
      .select([
        sql<"active" | "inactive" | "locked">`
          CASE
            WHEN (
              SELECT count(*)
              FROM login_attempts la
              WHERE la.email = u.email
                AND la.success = false
                AND la.attempted_at >= ${windowStart}
            ) >= ${PERMANENT_LOCKOUT_THRESHOLD} THEN 'locked'
            WHEN EXISTS (
              SELECT 1 FROM sessions s WHERE s.user_id = u.id
            ) THEN 'active'
            ELSE 'inactive'
          END
        `.as('status'),
        db.fn.countAll<string>().as('count')
      ])
      .groupBy('status')
      .execute();

    // Recent Registrations (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentRegistrationsPromise = db.selectFrom('users')
      .select(db.fn.countAll<string>().as('count'))
      .where('createdAt', '>=', sevenDaysAgo)
      .executeTakeFirstOrThrow();

    // User Growth Data (last 30 days, by day)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const userGrowthPromise = db.selectFrom('users')
      .select([
        sql<string>`DATE(created_at)`.as('date'),
        db.fn.countAll<string>().as('count')
      ])
      .where('createdAt', '>=', thirtyDaysAgo)
      .groupBy('date')
      .orderBy('date', 'asc')
      .execute();

    const [
      totalUsersResult,
      roleCountsResult,
      statusCountsResult,
      recentRegistrationsResult,
      userGrowthResult
    ] = await Promise.all([
      totalUsersPromise,
      roleCountsPromise,
      statusCountsPromise,
      recentRegistrationsPromise,
      userGrowthPromise
    ]);

    const response: OutputType = {
      totalUsers: parseInt(totalUsersResult.count, 10),
      usersByRole: {
        admin: parseInt(roleCountsResult.find(r => r.role === 'admin')?.count ?? '0', 10),
        user: parseInt(roleCountsResult.find(r => r.role === 'user')?.count ?? '0', 10),
      },
      usersByStatus: {
        active: parseInt(statusCountsResult.find(s => s.status === 'active')?.count ?? '0', 10),
        inactive: parseInt(statusCountsResult.find(s => s.status === 'inactive')?.count ?? '0', 10),
        locked: parseInt(statusCountsResult.find(s => s.status === 'locked')?.count ?? '0', 10),
      },
      recentRegistrations: parseInt(recentRegistrationsResult.count, 10),
      userGrowth: userGrowthResult.map((d: { date: string; count: string }) => ({
        date: d.date,
        count: parseInt(d.count, 10)
      }))
    };

    return new Response(superjson.stringify(response), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 401 });
    }
    if (error instanceof NotAuthorizedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 403 });
    }
    console.error("Error fetching admin stats:", error);
    const errorMessage = error instanceof Error ? error.message : "An internal server error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), { status: 500 });
  }
}