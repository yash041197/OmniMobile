import { getServerUserSession } from '../../helpers/getServerUserSession';
import { setServerSession } from '../../helpers/getSetServerSession';
import { db } from '../../helpers/db';
import superjson from 'superjson';

export async function handle(request: Request) {
  try {
    const { user, session } = await getServerUserSession(request);

    // Get today's mood
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaysMood = await db
      .selectFrom('moodLogs')
      .selectAll()
      .where('userId', '=', user.id)
      .where('loggedAt', '>=', today)
      .where('loggedAt', '<', tomorrow)
      .orderBy('loggedAt', 'desc')
      .executeTakeFirst();

    // Calculate current streak
    const moodEntries = await db
      .selectFrom('moodLogs')
      .select(['loggedAt'])
      .where('userId', '=', user.id)
      .orderBy('loggedAt', 'desc')
      .execute();

    let currentStreak = 0;
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    for (let i = 0; i < moodEntries.length; i++) {
      const loggedAt = moodEntries[i].loggedAt;
      if (!loggedAt) continue;
      
      const entryDate = new Date(loggedAt);
      entryDate.setHours(0, 0, 0, 0);
      
      const expectedDate = new Date(todayDate);
      expectedDate.setDate(todayDate.getDate() - i);

      if (entryDate.getTime() === expectedDate.getTime()) {
        currentStreak++;
      } else {
        break;
      }
    }

    // Calculate weekly average
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyMoods = await db
      .selectFrom('moodLogs')
      .select(['moodValue'])
      .where('userId', '=', user.id)
      .where('loggedAt', '>=', weekAgo)
      .execute();

    const weeklyAverage = weeklyMoods.length > 0 
      ? weeklyMoods.reduce((sum, mood) => sum + mood.moodValue, 0) / weeklyMoods.length
      : 0;

    const responseData = {
      todaysMood: todaysMood ? {
        id: todaysMood.id,
        moodValue: todaysMood.moodValue,
        emoji: todaysMood.emoji,
        notes: todaysMood.notes,
        loggedAt: todaysMood.loggedAt?.toISOString() || new Date().toISOString()
      } : null,
      currentStreak,
      weeklyAverage: Math.round(weeklyAverage * 10) / 10
    };

    const response = Response.json(superjson.serialize(responseData), {
      headers: { 'Content-Type': 'application/json' }
    });

    await setServerSession(response, {
      id: session.id,
      createdAt: session.createdAt,
      lastAccessed: session.lastAccessed.getTime(),
    });

    return response;
  } catch (error) {
    console.error('Mood data GET error:', error);
    if (error instanceof Error && error.message.includes('Not authenticated')) {
      return Response.json(superjson.serialize({ error: 'Not authenticated' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return Response.json(superjson.serialize({ error: 'Failed to retrieve mood data' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}