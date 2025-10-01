import { z } from "zod";
import superjson from "superjson";

// No input schema needed for this GET request
export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  activeUsers: {
    daily: number;
    weekly: number;
    monthly: number;
  };
  averageSessionDurationSeconds: number;
  featureUsage: {
    goalsCreated: number;
    shoppingListsCreated: number;
    moodLogsCreated: number;
  };
  userRetentionRatePercentage: number;
  popularFeatures: {
    feature: string;
    count: number;
  }[];
};

export const getEngagementAnalytics = async (
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/admin/analytics/engagement`, {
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
          : "Failed to fetch engagement analytics";
      throw new Error(errorMessage);
    } catch (e) {
      throw new Error(
        `Failed to fetch engagement analytics: ${result.statusText}`
      );
    }
  }

  return superjson.parse<OutputType>(await result.text());
};