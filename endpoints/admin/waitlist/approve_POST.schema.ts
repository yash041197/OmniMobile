import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  waitlistId: z.number().int().positive(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  success: true;
  userId: number;
  message: string;
};

export const postAdminWaitlistApprove = async (
  body: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/admin/waitlist/approve`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    const errorObject = superjson.parse(await result.text());
    const errorMessage =
      typeof errorObject === "object" &&
      errorObject !== null &&
      "error" in errorObject
        ? String(errorObject.error)
        : "Failed to approve waitlist user.";
    throw new Error(errorMessage);
  }
  return superjson.parse<OutputType>(await result.text());
};