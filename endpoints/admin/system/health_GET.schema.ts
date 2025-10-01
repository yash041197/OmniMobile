import { z } from "zod";
import superjson from "superjson";

// No input schema needed for this GET request
export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  database: {
    status: "ok" | "error";
    responseTimeMs: number | null;
    uptime: string | null;
  };
  api: {
    status: "ok" | "error";
    responseTimeMs: number;
    errorRate: string; // e.g., "0.1%" or "Not available"
  };
  server: {
    uptime: string | null;
    memoryUsage: string; // e.g., "75%" or "Not available"
    notes: string;
  };
};

export const getSystemHealth = async (
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/admin/system/health`, {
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
          : "Failed to fetch system health";
      throw new Error(errorMessage);
    } catch (e) {
      throw new Error(`Failed to fetch system health: ${result.statusText}`);
    }
  }

  return superjson.parse<OutputType>(await result.text());
};