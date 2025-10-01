import { z } from "zod";
import superjson from 'superjson';

export const schema = z.object({
  userId: z.number().int().positive("User ID must be a positive integer."),
  status: z.enum(["active", "inactive", "locked"]),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  message: string;
};

export const postUserStatus = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const response = await fetch(`/_api/admin/user/status`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    try {
      const errorObject = superjson.parse(await response.text());
      const errorMessage = typeof errorObject === 'object' && errorObject !== null && 'error' in errorObject 
        ? String(errorObject.error) 
        : "Failed to update user status.";
      throw new Error(errorMessage);
    } catch (e) {
      // Fallback if parsing fails
      throw new Error(`Failed to update user status: ${response.statusText}`);
    }
  }

  return superjson.parse<OutputType>(await response.text());
};