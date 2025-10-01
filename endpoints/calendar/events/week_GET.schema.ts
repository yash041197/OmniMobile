import { z } from "zod";
import superjson from 'superjson';
import { Selectable } from 'kysely';
import { CalendarEvents } from '../../../helpers/schema';

export const schema = z.object({
  weekOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = Selectable<CalendarEvents>[];

export { getWeekEvents };

const getWeekEvents = async (params: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedParams = schema.parse(params);
  // weekOf is already validated as a string in YYYY-MM-DD format
  const weekOfString = validatedParams.weekOf;
  const url = new URL(`/_api/calendar/events/week?weekOf=${weekOfString}`, window.location.origin);

  const result = await fetch(url.toString(), {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse(await result.text()) as { error?: string };
    throw new Error(errorObject.error || 'An unexpected error occurred');
  }
  return superjson.parse<OutputType>(await result.text());
};