import {
  z
} from "zod";
import superjson from 'superjson';

export const schema = z.object({
  eventType: z.enum(['client_error', 'client_performance']),
  details: z.record(z.any()),
});

export type InputType = z.infer < typeof schema > ;

export type OutputType = {
  success: boolean;
  logId ? : string;
  error ? : string;
};

export const postLogClientEvent = async (body: InputType, init ? : RequestInit): Promise < OutputType > => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/monitoring/logClientEvent`, {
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
    throw new Error(errorObject?.error || 'Unknown error occurred');
  }
  return superjson.parse < OutputType > (await result.text());
};