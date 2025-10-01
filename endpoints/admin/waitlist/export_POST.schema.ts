import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

// Output is a CSV string
export type OutputType = string;

export const postAdminWaitlistExport = async (
  body?: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/admin/waitlist/export`, {
    method: "POST",
    body: superjson.stringify(body ?? {}),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    const errorObject = superjson.parse(await result.text());
    const errorMessage = typeof errorObject === 'object' && errorObject !== null && 'error' in errorObject 
      ? String(errorObject.error) 
      : "Failed to export waitlist data";
    throw new Error(errorMessage);
  }
  // The response is expected to be plain text (CSV)
  return await result.text();
};