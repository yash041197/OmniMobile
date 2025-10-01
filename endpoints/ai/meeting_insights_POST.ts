import { schema, InputType, OutputType } from "./meeting_insights_POST.schema";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import superjson from "superjson";
import OpenAI from "openai";
import { format } from "date-fns";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is not set");
}

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse(await request.text());
    const { events, userContext } = schema.parse(json) as InputType;

    if (events.length === 0) {
      return new Response(
        superjson.stringify({
          preparationSuggestions: [],
          schedulingSuggestions: [],
          conflictAlerts: [],
        } satisfies OutputType),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const formattedEvents = events.map(event => ({
        title: event.title,
        description: event.description,
        startTime: format(new Date(event.startTime), "yyyy-MM-dd HH:mm"),
        endTime: format(new Date(event.endTime), "yyyy-MM-dd HH:mm"),
        attendees: event.attendees,
    }));

    const systemPrompt = `You are an expert productivity assistant named Omni. Your task is to analyze a user's upcoming calendar events and provide actionable insights. The user's name is ${user.displayName}. Today is ${format(new Date(), "EEEE, MMMM do, yyyy")}. The user's timezone is ${userContext.timezone || 'not specified'}.

Analyze the following events and provide insights in a structured JSON format.
- **preparationSuggestions**: For each meeting, provide 2-3 concise, actionable preparation tips. Consider the title, description, and attendees. If it's a 1:1, suggest reviewing past notes. If it's a client call, suggest checking recent communications.
- **schedulingSuggestions**: Analyze the user's schedule density. Suggest optimal times for focus work or new meetings based on gaps. Mention if the day looks packed and suggest rescheduling non-critical items if possible.
- **conflictAlerts**: Identify any direct overlaps or back-to-back meetings with no travel/prep time. For each conflict, describe the issue and suggest a resolution.

Respond ONLY with a valid JSON object matching this structure:
{
  "preparationSuggestions": [
    { "eventTitle": "string", "suggestions": ["string", "string"] }
  ],
  "schedulingSuggestions": ["string", "string"],
  "conflictAlerts": [
    { "conflictingEvents": ["string", "string"], "alert": "string", "resolution": "string" }
  ]
}`;

    const userPrompt = `Here are my events for today: ${JSON.stringify(formattedEvents, null, 2)}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.5,
      max_tokens: 1500,
      user: `user-${user.id}`,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("AI returned an empty response.");
    }

    const insights = JSON.parse(content);

    return new Response(superjson.stringify(insights satisfies OutputType), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error getting meeting insights:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}