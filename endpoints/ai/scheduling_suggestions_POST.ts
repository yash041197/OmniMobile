import { db } from "../../helpers/db";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, InputType, OutputType } from "./scheduling_suggestions_POST.schema";
import superjson from "superjson";
import { OpenAI } from "openai";
import { addMinutes, format } from "date-fns";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is not set");
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse(await request.text());
    const input: InputType = schema.parse(json);

    const { duration, timeRange, meetingType, attendees } = input;

    // 1. Fetch user's existing calendar events
    const existingEvents = await db
      .selectFrom("calendarEvents")
      .select(["startTime", "endTime", "title"])
      .where("userId", "=", user.id)
      .where("startTime", "<=", timeRange.end)
      .where("endTime", ">=", timeRange.start)
      .orderBy("startTime", "asc")
      .execute();

    // 2. Fetch user preferences (timezone, quiet hours)
    const userProfile = await db
      .selectFrom("userProfiles")
      .select("timezone")
      .where("userId", "=", user.id)
      .executeTakeFirst();
    
    const notificationSettings = await db
      .selectFrom("notificationSettings")
      .select(["quietHoursStart", "quietHoursEnd", "quietHoursEnabled"])
      .where("userId", "=", user.id)
      .executeTakeFirst();

    // 3. Construct the prompt for OpenAI
    const prompt = `
      You are an intelligent scheduling assistant. Your task is to find the 3 best meeting slots for a user based on their calendar, preferences, and the meeting details.

      User Details:
      - Current Timezone: ${userProfile?.timezone || 'Not specified'}
      - Business/Working Hours: ${notificationSettings?.quietHoursEnabled ? `${notificationSettings.quietHoursStart} to ${notificationSettings.quietHoursEnd}` : 'Not specified. Assume 9 AM to 5 PM.'}
      - Existing Schedule for the period of ${format(timeRange.start, 'PPP')} to ${format(timeRange.end, 'PPP')}:
        ${existingEvents.length > 0 ? existingEvents.map(e => `- "${e.title}" from ${format(new Date(e.startTime), 'p')} to ${format(new Date(e.endTime), 'p')} on ${format(new Date(e.startTime), 'MMM d')}`).join('\n') : 'No scheduled events.'}

      Meeting Request:
      - Duration: ${duration} minutes
      - Type: ${meetingType || 'General Meeting'}
      - Attendees: ${attendees && attendees.length > 0 ? attendees.join(', ') : 'Just the user'}
      - Desired Time Range to find slots in: ${format(timeRange.start, 'PPP p')} to ${format(timeRange.end, 'PPP p')}

      Your Task:
      1. Analyze the user's schedule to identify free slots within the desired time range and working hours.
      2. Avoid back-to-back meetings if possible, suggesting slots with at least a 15-minute buffer.
      3. Prioritize times when the user seems to be most productive (e.g., fewer meetings, common meeting times).
      4. Provide exactly 3 suggestions. If you cannot find 3 ideal slots, provide the best available ones.
      5. For each suggestion, provide a start time and a brief, user-friendly reasoning (max 15 words).

      Output Format:
      Return a JSON array of objects, where each object has "startTime" (in strict ISO 8601 format, e.g., "YYYY-MM-DDTHH:mm:ss.sssZ") and "reasoning" (a string). Do not include any other text or explanations outside of the JSON array.
    `;

    // 4. Call OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.5,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("AI did not return any content.");
    }

    // The model might wrap the array in a key, e.g. { "suggestions": [...] }
    let suggestionsData;
    try {
      const parsedContent = JSON.parse(content);
      if (Array.isArray(parsedContent)) {
        suggestionsData = parsedContent;
      } else if (typeof parsedContent === 'object' && parsedContent !== null) {
        const key = Object.keys(parsedContent).find(k => Array.isArray(parsedContent[k]));
        if (key) {
          suggestionsData = parsedContent[key];
        }
      }

      if (!suggestionsData) {
        throw new Error("Could not find suggestions array in AI response.");
      }
    } catch (e) {
      console.error("Failed to parse AI response:", content, e);
      throw new Error("Received an invalid format from the AI assistant.");
    }
    
    // 5. Format and return the response
    const suggestions = suggestionsData.map((s: any) => {
      const startTime = new Date(s.startTime);
      return {
        startTime,
        endTime: addMinutes(startTime, duration),
        reasoning: s.reasoning,
      };
    });

    return new Response(superjson.stringify({ suggestions } satisfies OutputType), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error fetching scheduling suggestions:", error);
    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}