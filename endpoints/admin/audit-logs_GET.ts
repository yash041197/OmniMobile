import { schema, OutputType } from "./audit-logs_GET.schema";
import { authorize, NotAuthorizedError } from "../../helpers/authorize";
import { NotAuthenticatedError } from "../../helpers/getSetServerSession";
import { db } from "../../helpers/db";
import superjson from 'superjson';
import { sql } from 'kysely';

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ['admin'] });

    const url = new URL(request.url);
    const queryParams = Object.fromEntries(url.searchParams.entries());
    
    const { 
      page = 1, 
      limit = 20, 
      searchQuery,
      userId,
      eventCategory,
      startDate,
      endDate
    } = schema.parse(queryParams);

    const offset = (page - 1) * limit;

    let query = db.selectFrom('auditLogs')
      .leftJoin('users', 'auditLogs.userId', 'users.id')
      .selectAll('auditLogs')
      .select(['users.displayName', 'users.email']);

    let countQuery = db.selectFrom('auditLogs')
      .leftJoin('users', 'auditLogs.userId', 'users.id')
      .select(db.fn.countAll().as('count'));

    if (searchQuery) {
      const searchPattern = `%${searchQuery}%`;
      query = query.where(sql`
        audit_logs.event_type ILIKE ${searchPattern} OR
        users.display_name ILIKE ${searchPattern} OR
        users.email ILIKE ${searchPattern} OR
        audit_logs.ip_address ILIKE ${searchPattern} OR
        (audit_logs.details::text) ILIKE ${searchPattern}
      `);
      countQuery = countQuery.where(sql`
        audit_logs.event_type ILIKE ${searchPattern} OR
        users.display_name ILIKE ${searchPattern} OR
        users.email ILIKE ${searchPattern} OR
        audit_logs.ip_address ILIKE ${searchPattern} OR
        (audit_logs.details::text) ILIKE ${searchPattern}
      `);
    }

    if (userId) {
      query = query.where('auditLogs.userId', '=', userId);
      countQuery = countQuery.where('auditLogs.userId', '=', userId);
    }
    if (eventCategory) {
      query = query.where('auditLogs.eventCategory', '=', eventCategory);
      countQuery = countQuery.where('auditLogs.eventCategory', '=', eventCategory);
    }
    if (startDate) {
      query = query.where('auditLogs.createdAt', '>=', new Date(startDate));
      countQuery = countQuery.where('auditLogs.createdAt', '>=', new Date(startDate));
    }
    if (endDate) {
      query = query.where('auditLogs.createdAt', '<=', new Date(endDate));
      countQuery = countQuery.where('auditLogs.createdAt', '<=', new Date(endDate));
    }

    const logs = await query
      .orderBy('auditLogs.createdAt', 'desc')
      .limit(limit)
      .offset(offset)
      .execute();

    const totalResult = await countQuery.executeTakeFirstOrThrow();
    const totalCount = Number(totalResult.count);
    const totalPages = Math.ceil(totalCount / limit);

    const response: OutputType = {
      logs: logs.map(log => ({
        ...log,
        user: log.userId && log.displayName && log.email 
          ? { displayName: log.displayName, email: log.email } 
          : undefined
      })),
      totalCount,
      totalPages,
      currentPage: page,
    };

    return new Response(superjson.stringify(response), {
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Error fetching audit logs:", error);
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 401 });
    }
    if (error instanceof NotAuthorizedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 403 });
    }
    if (error instanceof Error) {
      return new Response(superjson.stringify({ error: error.message }), { status: 400 });
    }
    return new Response(superjson.stringify({ error: 'An internal error occurred.' }), { status: 500 });
  }
}