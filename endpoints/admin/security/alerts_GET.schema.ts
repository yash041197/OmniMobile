import { z } from "zod";
import superjson from "superjson";

// No input schema needed for this GET request
export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  failedLoginAttempts: {
    email: string;
    timestamp: Date;
  }[];
  accountLockoutEvents: {
    email: string;
    failedAttempts: number;
  }[];
  suspiciousActivityPatterns: {
    pattern: string;
    count: number;
  }[];
  rateLimitViolations: {
    count: number;
    notes: string;
  };
  ipBasedAlerts: {
    count: number;
    notes: string;
  };
};

export const getSecurityAlerts = async (
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/admin/security/alerts`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    try {
      const errorObject = superjson.parse(await result.text());
      const errorMessage =
        typeof errorObject === "object" &&
        errorObject !== null &&
        "error" in errorObject
          ? String(errorObject.error)
          : "Failed to fetch security alerts";
      throw new Error(errorMessage);
    } catch (e) {
      throw new Error(`Failed to fetch security alerts: ${result.statusText}`);
    }
  }

  return superjson.parse<OutputType>(await result.text());
};