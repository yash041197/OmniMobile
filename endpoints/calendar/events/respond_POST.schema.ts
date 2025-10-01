import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { CalendarEvents } from '../../../helpers/schema';

export const EventResponseSchema = z.enum(["accepted", "declined", "tentative"]);
export type EventResponseType = z.infer<typeof EventResponseSchema>;

export const schema = z.object({
  eventId: z.number(),
  response: EventResponseSchema
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  event: Selectable<CalendarEvents>;
} | {
  error: string;
  details?: any;
};

export const postRespondEvent = async (
body: InputType,
init?: RequestInit)
: Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/calendar/events/respond`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  const text = await result.text();
  if (!result.ok) {
    try {
      const errorObject = superjson.parse(text) as { error?: string };
      throw new Error(errorObject.error || "An unknown error occurred");
    } catch (e) {
      throw new Error("An unknown error occurred during response parsing");
    }
  }

  return superjson.parse<OutputType>(text);
};