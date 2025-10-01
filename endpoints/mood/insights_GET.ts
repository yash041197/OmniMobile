import { getServerUserSession } from '../../helpers/getServerUserSession';
import { setServerSession } from '../../helpers/getSetServerSession';
import { db } from '../../helpers/db';
import superjson from 'superjson';

export async function handle(request: Request) {
  try {
    const { user, session } = await getServerUserSession(request);

    // Get mood data for analysis
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [moodData, goalData] = await Promise.all([
      db
        .selectFrom('moodLogs')
        .selectAll()
        .where('userId', '=', user.id)
        .where('loggedAt', '>=', thirtyDaysAgo)
        .orderBy('loggedAt', 'desc')
        .execute(),
      db
        .selectFrom('goals')
        .select(['status', 'progress', 'createdAt', 'updatedAt'])
        .where('userId', '=', user.id)
        .where('updatedAt', '>=', thirtyDaysAgo)
        .execute()
    ]);

    const insights = [];

    if (moodData.length < 3) {
      return Response.json(superjson.serialize([]), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Calculate average mood
    const avgMood = moodData.reduce((sum, entry) => sum + entry.moodValue, 0) / moodData.length;
    
    // Trend analysis
    const recent7Days = moodData.slice(0, 7);
    const previous7Days = moodData.slice(7, 14);
    
    if (recent7Days.length >= 3 && previous7Days.length >= 3) {
      const recentAvg = recent7Days.reduce((sum, entry) => sum + entry.moodValue, 0) / recent7Days.length;
      const previousAvg = previous7Days.reduce((sum, entry) => sum + entry.moodValue, 0) / previous7Days.length;
      
      if (recentAvg > previousAvg + 0.3) {
        insights.push({
          type: 'trend',
          category: 'Improvement',
          message: `Your mood has been trending upward! You've been feeling ${((recentAvg - previousAvg) * 20).toFixed(0)}% better this week compared to last week.`,
          suggestion: 'Keep up whatever you\'re doing - it\'s working for your wellbeing!',
          sentiment: 'positive'
        });
      } else if (recentAvg < previousAvg - 0.3) {
        insights.push({
          type: 'trend',
          category: 'Attention Needed',
          message: `Your mood has been lower this week. It might be worth reflecting on what\'s changed recently.`,
          suggestion: 'Consider talking to someone you trust or practicing some self-care activities.',
          sentiment: 'negative'
        });
      }
    }

    // Goal correlation analysis
    const completedGoals = goalData.filter(goal => goal.status === 'completed').length;
    const inProgressGoals = goalData.filter(goal => goal.status === 'in_progress').length;
    
    if (completedGoals > 0 && avgMood > 3.5) {
      insights.push({
        type: 'correlation',
        category: 'Goals & Mood',
        message: `You tend to feel better when you complete goals! You've completed ${completedGoals} goals this month and maintained an above-average mood.`,
        suggestion: 'Keep setting and achieving small, manageable goals to maintain this positive momentum.',
        sentiment: 'positive'
      });
    }

    // Pattern analysis - day of week
    const dayMoodMap = new Map<number, number[]>();
    moodData.forEach(entry => {
      if (!entry.loggedAt) return;
      
      const dayOfWeek = new Date(entry.loggedAt).getDay();
      if (!dayMoodMap.has(dayOfWeek)) {
        dayMoodMap.set(dayOfWeek, []);
      }
      dayMoodMap.get(dayOfWeek)!.push(entry.moodValue);
    });

    let bestDay = -1;
    let bestDayAvg = 0;
    let worstDay = -1;
    let worstDayAvg = 5;

    dayMoodMap.forEach((moods, day) => {
      if (moods.length >= 2) {
        const avg = moods.reduce((sum, mood) => sum + mood, 0) / moods.length;
        if (avg > bestDayAvg) {
          bestDayAvg = avg;
          bestDay = day;
        }
        if (avg < worstDayAvg) {
          worstDayAvg = avg;
          worstDay = day;
        }
      }
    });

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    if (bestDay !== -1 && worstDay !== -1 && bestDay !== worstDay) {
      insights.push({
        type: 'pattern',
        category: 'Weekly Pattern',
        message: `You tend to feel best on ${dayNames[bestDay]}s and lowest on ${dayNames[worstDay]}s.`,
        suggestion: `Try to schedule enjoyable activities on ${dayNames[worstDay]}s and protect your energy on ${dayNames[bestDay]}s.`,
        sentiment: 'neutral'
      });
    }

    // Streak insights
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < moodData.length; i++) {
      const loggedAt = moodData[i].loggedAt;
      if (!loggedAt) continue;
      
      const entryDate = new Date(loggedAt);
      entryDate.setHours(0, 0, 0, 0);
      
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);

      if (entryDate.getTime() === expectedDate.getTime()) {
        currentStreak++;
      } else {
        break;
      }
    }

    if (currentStreak >= 7) {
      insights.push({
        type: 'pattern',
        category: 'Consistency',
        message: `Amazing! You've been tracking your mood for ${currentStreak} days straight. This kind of self-awareness is key to emotional wellbeing.`,
        suggestion: 'Consider setting a goal to reach 30 days of consistent mood tracking.',
        sentiment: 'positive'
      });
    }

    const response = Response.json(superjson.serialize(insights), {
      headers: { 'Content-Type': 'application/json' }
    });

    await setServerSession(response, {
      id: session.id,
      createdAt: session.createdAt,
      lastAccessed: session.lastAccessed.getTime(),
    });

    return response;
  } catch (error) {
    console.error('Mood insights GET error:', error);
    if (error instanceof Error && error.message.includes('Not authenticated')) {
      return Response.json(superjson.serialize({ error: 'Not authenticated' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return Response.json(superjson.serialize({ error: 'Failed to retrieve mood insights' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}