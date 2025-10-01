import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { WaitingList } from "../../helpers/schema";

export const schema = z.object({
  limit: z.coerce.number().int().positive().default(10),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export type InputType = z.infer<typeof schema>;

type WaitlistEntry = Pick<Selectable<WaitingList>, "id" | "displayName" | "email" | "requestedAt" | "status"> & {
  hasCompletedSurvey: boolean;
};

export type OutputType = {
  metrics: {
    totalSignups: number;
    surveyCompletionCount: number;
    surveyCompletionRate: number;
  };
  waitlist: WaitlistEntry[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    totalPages: number;
    currentPage: number;
  };
  analytics: {
    signupTrends: { date: string; signups: number }[];
    featureDemand: { feature: string; count: number }[];
    pricingPreference: { name: string; value: number }[];
  };
};

export const getAdminWaitlist = async (
  params: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedParams = schema.parse(params);
  const searchParams = new URLSearchParams({
    limit: validatedParams.limit.toString(),
    offset: validatedParams.offset.toString(),
  });

  const result = await fetch(
    `/_api/admin/waitlist?${searchParams.toString()}`,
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
    const errorObject = superjson.parse(await result.text());
    const errorMessage = typeof errorObject === 'object' && errorObject !== null && 'error' in errorObject 
      ? String(errorObject.error) 
      : "Failed to fetch waitlist data";
    throw new Error(errorMessage);
  }
  return superjson.parse<OutputType>(await result.text());
};