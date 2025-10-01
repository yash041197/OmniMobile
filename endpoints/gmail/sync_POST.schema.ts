import { z } from "zod";
import superjson from 'superjson';

export const schema = z.object({
  maxResults: z.number().int().min(1).max(500).optional().default(100),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  success: boolean;
  syncedCount: number;
  newHistoryId: string;
};

export const postGmailSync = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/gmail/sync`, {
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
    throw new Error(errorObject.error || 'An unexpected error occurred');
  }
  return superjson.parse<OutputType>(await result.text());
};