import { getServerUserSession } from '../../helpers/getServerUserSession';
import { setServerSession } from '../../helpers/getSetServerSession';
import { db } from '../../helpers/db';
import { sql } from 'kysely';
import { schema } from './today_GET.schema';
import superjson from 'superjson';

export async function handle(request: Request) {
  try {
    const { user, session } = await getServerUserSession(request);
    
    // Validate input (empty object for GET with no params)
    const validatedInput = schema.parse({});

    // Query goals due today using SQL date functions to avoid timezone issues
    const goals = await db
      .selectFrom('goals')
      .selectAll()
      .where('userId', '=', user.id)
      .where(sql`date(due_date) = current_date`)
      .where('status', '!=', 'completed')
      .orderBy('dueDate', 'asc')
      .orderBy('priority', 'desc')
      .execute();

    const response = Response.json(superjson.serialize({ goals }), {
      headers: { 'Content-Type': 'application/json' }
    });

    // Update session cookie
    await setServerSession(response, {
      id: session.id,
      createdAt: session.createdAt,
      lastAccessed: session.lastAccessed.getTime(),
    });

    return response;
  } catch (error) {
    console.error('Goals today GET error:', error);
    if (error instanceof Error && error.message.includes('Not authenticated')) {
      return Response.json(superjson.serialize({ error: 'Not authenticated' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return Response.json(superjson.serialize({ error: 'Failed to fetch today\'s goals' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}