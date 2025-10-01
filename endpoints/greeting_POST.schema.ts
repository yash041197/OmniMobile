import { z } from "zod";
import superjson from 'superjson';

export const schema = z.object({
  name: z.string()
});

export type InputType = z.infer<typeof schema>;

// Note: do not define zod schema for output type - just define the type directly
// If the type comes from database, use Selectable<TableName> from kysely directly or with some type transformations to ensure a single source of truth
export type OutputType = {
  message: string
};

export const postGreeting = async (body: z.infer<typeof schema>, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/greeting`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse<{ error: string }>(await result.text());
    throw new Error(errorObject.error);
  }
  return superjson.parse<OutputType>(await result.text());
};