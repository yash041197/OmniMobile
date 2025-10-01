import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { CalendarEvents } from "../../helpers/schema";

const CalendarEventSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  startTime: z.date(),
  endTime: z.date(),
  attendees: z.any().nullable(),
});

export const schema = z.object({
  events: z.array(CalendarEventSchema),
  userContext: z.object({
    timezone: z.string().optional(),
  }),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  preparationSuggestions: {
    eventTitle: string;
    suggestions: string[];
  }[];
  schedulingSuggestions: string[];
  conflictAlerts: {
    conflictingEvents: string[];
    alert: string;
    resolution: string;
  }[];
};

export const postMeetingInsights = async (
  body: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/ai/meeting_insights`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse(await result.text()) as any;
    throw new Error(errorObject.error || "Failed to get meeting insights.");
  }
  return superjson.parse<OutputType>(await result.text());
};