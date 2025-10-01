import { z } from "zod";
import superjson from 'superjson';

export const schema = z.object({
  duration: z.number().min(1, "Duration must be at least 1 minute."),
  timeRange: z.object({
    start: z.date(),
    end: z.date(),
  }),
  meetingType: z.string().optional(),
  attendees: z.array(z.string().email()).optional(),
});

export type InputType = z.infer<typeof schema>;

export type Suggestion = {
  startTime: Date;
  endTime: Date;
  reasoning: string;
};

export type OutputType = {
  suggestions: Suggestion[];
};

export const postSchedulingSuggestions = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/ai/scheduling_suggestions`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse(await result.text()) as { error?: string };
    throw new Error(errorObject.error || "Failed to get scheduling suggestions.");
  }
  return superjson.parse<OutputType>(await result.text());
};