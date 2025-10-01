import {
  getServerUserSession
} from '../../helpers/getServerUserSession';
import {
  NotAuthenticatedError
} from '../../helpers/getSetServerSession';
import {
  db,
  checkDatabaseHealth
} from '../../helpers/db';
import {
  OutputType
} from './errors_GET.schema';
import superjson from 'superjson';
import {
  sql
} from 'kysely';

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);

    if (user.role !== 'admin') {
      return new Response(superjson.stringify({
        error: 'Forbidden: Admin access required'
      }), {
        status: 403
      });
    }
  } catch (error) {
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({
        error: 'Authentication required'
      }), {
        status: 401
      });
    }
    
    console.error('Authentication error:', error);
    return new Response(superjson.stringify({
      error: 'Authentication failed'
    }), {
      status: 401
    });
  }

  try {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // System Health
    const dbHealth = await checkDatabaseHealth();

    // Error Summary
    const errorLogs = await db
      .selectFrom('auditLogs')
      .select([
        'eventType',
        sql < number > `count(*)::int`.as('count'),
        db.fn.max('createdAt').as('lastSeen'),
      ])
      .where('eventCategory', '=', 'system')
      .where('createdAt', '>=', twentyFourHoursAgo)
      .groupBy('eventType')
      .orderBy('count', 'desc')
      .execute();

    const totalErrors24h = errorLogs.reduce((sum, row) => sum + row.count, 0);

    // Performance Summary
    const clientPerf = await db
      .selectFrom('auditLogs')
      .select(eb => [
        eb.fn.avg(sql `("details"->>'duration')::numeric`).as('avgDuration'),
        sql < number > `percentile_cont(0.95) within group (order by ("details"->>'duration')::numeric)`.as('p95Duration'),
        sql < number > `count(*)::int`.as('totalCount'),
        sql < number > `count(*) filter (where ("details"->>'duration')::numeric > 1000)::int`.as('slowCount'),
      ])
      .where('eventType', '=', 'client_performance')
      .where('createdAt', '>=', twentyFourHoursAgo)
      .executeTakeFirst();

    const serverPerf = await db
      .selectFrom('auditLogs')
      .select(eb => [
        eb.fn.avg(sql `("details"->>'duration')::numeric`).as('avgDuration'),
        sql < number > `percentile_cont(0.95) within group (order by ("details"->>'duration')::numeric)`.as('p95Duration'),
        sql < number > `count(*)::int`.as('totalCount'),
        sql < number > `count(*) filter (where ("details"->>'duration')::numeric > 500)::int`.as('slowCount'),
      ])
      .where('eventType', '=', 'server_performance')
      .where('createdAt', '>=', twentyFourHoursAgo)
      .executeTakeFirst();

    const output: OutputType = {
      systemHealth: {
        db: dbHealth,
        status: dbHealth.healthy ? 'ok' : 'degraded',
      },
      errorSummary: {
        totalErrors24h,
        errorsByType: errorLogs.map(e => ({
          type: e.eventType,
          count: e.count,
          lastSeen: e.lastSeen || new Date(),
        })),
      },
      performanceSummary: {
        clientPerformance: {
          avgDuration: clientPerf ? Number(clientPerf.avgDuration) : null,
          p95Duration: clientPerf ? Number(clientPerf.p95Duration) : null,
          slowCount: clientPerf ? clientPerf.slowCount : 0,
          totalCount: clientPerf ? clientPerf.totalCount : 0,
        },
        serverPerformance: {
          avgDuration: serverPerf ? Number(serverPerf.avgDuration) : null,
          p95Duration: serverPerf ? Number(serverPerf.p95Duration) : null,
          slowCount: serverPerf ? serverPerf.slowCount : 0,
          totalCount: serverPerf ? serverPerf.totalCount : 0,
        },
      },
    };

    return new Response(superjson.stringify(output), {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('Failed to fetch monitoring data:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new Response(superjson.stringify({
      error: `Failed to fetch monitoring data: ${errorMessage}`
    }), {
      status: 500
    });
  }
}