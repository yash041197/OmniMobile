import { db } from '../../helpers/db';
import { getServerUserSession } from '../../helpers/getServerUserSession';
import { schema, OutputType } from './feedback_GET.schema';
import superjson from 'superjson';
import { Kysely, sql } from 'kysely';
import { DB } from '../../helpers/schema';

export async function handle(request: Request): Promise<Response> {
  try {
    const { user } = await getServerUserSession(request);
    if (!user || user.role !== 'admin') {
      return new Response(superjson.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(request.url);
    const queryParams = Object.fromEntries(url.searchParams.entries());

    // Coerce numeric params from string
    const parsedParams = {
      ...queryParams,
      page: queryParams.page ? parseInt(queryParams.page, 10) : undefined,
      limit: queryParams.limit ? parseInt(queryParams.limit, 10) : undefined,
    };

    const validatedInput = schema.parse(parsedParams);
    const { page, limit, issueType, priority, status, search } = validatedInput;
    const offset = (page - 1) * limit;

    const buildBaseQuery = () =>
      db.selectFrom('feedbackSubmissions')
        .innerJoin('users', 'users.id', 'feedbackSubmissions.userId');

    type BaseQuery = ReturnType<typeof buildBaseQuery>;

    const applyFilters = (q: BaseQuery): BaseQuery => {
      let query = q;
      if (issueType) query = query.where('feedbackSubmissions.issueType', '=', issueType);
      if (priority) query = query.where('feedbackSubmissions.priority', '=', priority);
      if (status) query = query.where('feedbackSubmissions.status', '=', status);
      if (search) {
        const like = `%${search}%`;
        query = query.where(eb =>
          eb.or([
            eb('feedbackSubmissions.ticketId', 'ilike', like),
            eb('users.email', 'ilike', like),
            eb('feedbackSubmissions.subject', 'ilike', like),
          ])
        );
      }
      return query;
    };

    const dataQuery = applyFilters(buildBaseQuery())
      .selectAll('feedbackSubmissions')
      .select([
        'users.id as userId',
        'users.email as userEmail',
        'users.displayName as userDisplayName',
        'users.avatarUrl as userAvatarUrl',
      ])
      .orderBy('feedbackSubmissions.createdAt', 'desc')
      .limit(limit)
      .offset(offset);

    const countQuery = applyFilters(buildBaseQuery())
      .select(db.fn.countAll().as('total'));

    const [submissions, countResult] = await Promise.all([
      dataQuery.execute(),
      countQuery.executeTakeFirstOrThrow(),
    ]);

    const totalItems = Number(countResult.total);
    const totalPages = Math.ceil(totalItems / limit);

    const response: OutputType = {
      data: submissions.map(s => ({
        ticketId: s.ticketId,
        subject: s.subject,
        issueType: s.issueType,
        priority: s.priority,
        status: s.status,
        createdAt: s.createdAt as Date,
        user: {
          id: s.userId,
          email: s.userEmail,
          displayName: s.userDisplayName,
          avatarUrl: s.userAvatarUrl,
        },
      })),
      pagination: {
        totalItems,
        totalPages,
        currentPage: page,
        limit,
      },
    };

    return new Response(superjson.stringify(response), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error fetching feedback submissions:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}