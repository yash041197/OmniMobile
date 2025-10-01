import { z } from "zod";
import superjson from 'superjson';

export const schema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(25).optional(),
  pageToken: z.string().optional(),
  query: z.string().optional(),
  labelIds: z.array(z.string()).optional(),
});

export type InputType = z.infer<typeof schema>;

// This is a simplified representation of the Gmail API message resource
export type GmailMessage = {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  historyId: string;
  internalDate: string; // timestamp ms
  payload: {
    partId: string;
    mimeType: string;
    filename: string;
    headers: { name: string; value: string }[];
    body: {
      size: number;
      data?: string; // base64url encoded
    };
    parts?: any[]; // Recursive structure for multipart messages
  };
  sizeEstimate: number;
  raw?: string;
};

export type OutputType = {
  messages: GmailMessage[];
  nextPageToken?: string;
  resultSizeEstimate: number;
};

export const getGmailMessages = async (params: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedParams = schema.parse(params);
  const searchParams = new URLSearchParams();
  
  if (validatedParams.limit) searchParams.set('limit', String(validatedParams.limit));
  if (validatedParams.pageToken) searchParams.set('pageToken', validatedParams.pageToken);
  if (validatedParams.query) searchParams.set('query', validatedParams.query);
  if (validatedParams.labelIds) {
    validatedParams.labelIds.forEach(id => searchParams.append('labelIds[]', id));
  }

  const result = await fetch(`/_api/gmail/messages?${searchParams.toString()}`, {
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