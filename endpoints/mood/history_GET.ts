import { getServerUserSession } from '../../helpers/getServerUserSession';
import { setServerSession } from '../../helpers/getSetServerSession';
import { db } from '../../helpers/db';
import superjson from 'superjson';

export async function handle(request: Request) {
  try {
    const { user, session } = await getServerUserSession(request);
    const url = new URL(request.url);
    const days = parseInt(url.searchParams.get('days') || '14');

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - days);

    const moodHistory = await db
      .selectFrom('moodLogs')
      .selectAll()
      .where('userId', '=', user.id)
      .where('loggedAt', '>=', daysAgo)
      .orderBy('loggedAt', 'asc')
      .execute();

    const formattedHistory = moodHistory.map(mood => ({
      id: mood.id,
      moodValue: mood.moodValue,
      emoji: mood.emoji,
      notes: mood.notes,
      loggedAt: mood.loggedAt?.toISOString() || new Date().toISOString()
    }));

    const response = Response.json(superjson.serialize(formattedHistory), {
      headers: { 'Content-Type': 'application/json' }
    });

    await setServerSession(response, {
      id: session.id,
      createdAt: session.createdAt,
      lastAccessed: session.lastAccessed.getTime(),
    });

    return response;
  } catch (error) {
    console.error('Mood history GET error:', error);
    if (error instanceof Error && error.message.includes('Not authenticated')) {
      return Response.json(superjson.serialize({ error: 'Not authenticated' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return Response.json(superjson.serialize({ error: 'Failed to retrieve mood history' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}