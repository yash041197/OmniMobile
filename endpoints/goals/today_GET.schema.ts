import { z } from "zod";
import superjson from 'superjson';
import type { Selectable } from 'kysely';
import type { Goals } from '../../helpers/schema';

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type GoalForToday = Selectable<Goals>;

export type OutputType = {
  goals: GoalForToday[];
};

export const getGoalsToday = async (init?: RequestInit): Promise<OutputType> => {
  const result = await fetch(`/_api/goals/today`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse(await result.text()) as { error?: string };
    throw new Error(errorObject.error || "Failed to fetch today's goals");
  }
  return superjson.parse<OutputType>(await result.text());
};