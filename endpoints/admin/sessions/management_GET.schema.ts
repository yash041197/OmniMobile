import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  limit: z.coerce.number().int().positive().default(25),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export type InputType = z.infer<typeof schema>;

export type ActiveSession = {
  sessionId: string;
  userId: number;
  email: string;
  displayName: string;
  createdAt: Date;
  expiresAt: Date;
  lastAccessed: Date;
  deviceInfo: string | null; // e.g., "Chrome on macOS"
  ipAddress: string | null;
};

export type OutputType = {
  sessions: ActiveSession[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    totalPages: number;
    currentPage: number;
  };
};

export const getActiveSessions = async (
  params: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedParams = schema.parse(params);
  const searchParams = new URLSearchParams({
    limit: validatedParams.limit.toString(),
    offset: validatedParams.offset.toString(),
  });

  const result = await fetch(
    `/_api/admin/sessions/management?${searchParams.toString()}`,
    {
      method: "GET",
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    }
  );

  if (!result.ok) {
    try {
      const errorObject = superjson.parse<{ error?: string }>(await result.text());
      throw new Error(errorObject.error || "Failed to fetch active sessions");
    } catch (e) {
      throw new Error(`Failed to fetch active sessions: ${result.statusText}`);
    }
  }

  return superjson.parse<OutputType>(await result.text());
};