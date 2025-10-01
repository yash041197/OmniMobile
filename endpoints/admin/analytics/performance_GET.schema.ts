import { z } from "zod";
import superjson from "superjson";

// No input schema needed for this GET request
export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  pageLoadTimes: string; // e.g., "Not available from backend"
  apiResponseTimes: {
    averageMs: number;
    notes: string;
  };
  databaseQueryPerformance: {
    averageQueryMs: number;
    notes: string;
  };
  errorRates: {
    total: string;
    byEndpoint: string;
    notes: string;
  };
  userExperienceMetrics: {
    lcp: string;
    fid: string;
    cls: string;
    notes: string;
  };
};

export const getPerformanceAnalytics = async (
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/admin/analytics/performance`, {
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
          : "Failed to fetch performance analytics";
      throw new Error(errorMessage);
    } catch (e) {
      throw new Error(
        `Failed to fetch performance analytics: ${result.statusText}`
      );
    }
  }

  return superjson.parse<OutputType>(await result.text());
};