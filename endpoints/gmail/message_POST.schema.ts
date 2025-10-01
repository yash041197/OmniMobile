import { z } from "zod";
import superjson from 'superjson';

export const schema = z.object({
  to: z.string().email(),
  subject: z.string(),
  body: z.string(),
  threadId: z.string().optional(), // For replies
  inReplyTo: z.string().optional(), // Message-ID for replies
  references: z.string().optional(), // References header for replies
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  id: string | null | undefined;
  threadId: string | null | undefined;
  labelIds: string[] | null | undefined;
};

export const postGmailMessage = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/gmail/message`, {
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