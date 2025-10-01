import { z } from "zod";

export const schema = z.object({});

export type OutputType =
  | {
      hasEntry: false;
      hasCompletedSurvey: false;
    }
  | {
      hasEntry: true;
      hasCompletedSurvey: boolean;
      status: string;
      positionInQueue: number | null;
      approvedAt: Date | null;
    }
  | {
      error: string;
    };

export const getWaitlistStatus = async (
  body: z.infer<typeof schema> = {},
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/waitlist/status`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  return result.json();
};