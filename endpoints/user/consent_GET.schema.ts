import { z } from 'zod';
import superjson from 'superjson';
import { ConsentType, consentTypes } from '../../helpers/consentConstants';

export const schema = z.object({});

export type ConsentMap = {
  version: string | null;
} & {
  [key in ConsentType]?: boolean;
};

export type OutputType = ConsentMap;

export const getConsent = async (init?: RequestInit): Promise<OutputType> => {
  const result = await fetch(`/_api/user/consent`, {
    method: 'GET',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse(await result.text()) as any;
    throw new Error((errorObject?.error as string) || 'Failed to fetch consent data');
  }
  return superjson.parse<OutputType>(await result.text());
};