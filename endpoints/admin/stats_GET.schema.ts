import { z } from "zod";
import superjson from "superjson";

// No input schema needed for a simple GET request
export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  totalUsers: number;
  usersByRole: {
    admin: number;
    user: number;
  };
  usersByStatus: {
    active: number;
    inactive: number;
    locked: number;
  };
  recentRegistrations: number; // Last 7 days
  userGrowth: {
    date: string; // YYYY-MM-DD
    count: number;
  }[]; // Last 30 days
};

export const getAdminStats = async (init?: RequestInit): Promise<OutputType> => {
  const result = await fetch(`/_api/admin/stats`, {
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
      const errorMessage = typeof errorObject === 'object' && errorObject !== null && 'error' in errorObject 
        ? String(errorObject.error) 
        : "Failed to fetch admin statistics";
      throw new Error(errorMessage);
    } catch (e) {
      // Fallback if parsing fails
      throw new Error(`Failed to fetch admin statistics: ${result.statusText}`);
    }
  }

  return superjson.parse<OutputType>(await result.text());
};