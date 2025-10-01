import { z } from "zod";
import superjson from "superjson";

// No input schema needed for this GET request
export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  rateLimitStatus: {
    notes: string;
    configs: {
      scope: string; // e.g., "User API", "IP Address"
      limit: string; // e.g., "100 requests per minute"
      description: string;
    }[];
  };
  violations: {
    notes: string;
    recentViolations: {
      timestamp: Date;
      identifier: string; // IP or User ID
      scope: string;
    }[];
  };
};

export const getRateLimits = async (
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/admin/security/rate_limits`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    try {
      const errorObject = superjson.parse<{ error?: string }>(await result.text());
      throw new Error(errorObject.error || "Failed to fetch rate limits");
    } catch (e) {
      throw new Error(`Failed to fetch rate limits: ${result.statusText}`);
    }
  }

  return superjson.parse<OutputType>(await result.text());
};