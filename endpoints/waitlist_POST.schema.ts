import { z } from "zod";
import superjson from 'superjson';

export const schema = z.object({
  displayName: z.string().min(2, { message: "Name must be at least 2 characters." }).max(50, { message: "Name cannot exceed 50 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = 
  | { success: true; position: number }
  | { error: string };

export const postWaitlist = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const response = await fetch(`/_api/waitlist`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const resultText = await response.text();
  const resultJson = superjson.parse<OutputType>(resultText);

  if (!response.ok) {
    if ('error' in resultJson) {
      throw new Error(resultJson.error);
    }
    throw new Error(`An unknown error occurred: ${response.statusText}`);
  }
  
  return resultJson;
};