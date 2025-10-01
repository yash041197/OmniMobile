import { z } from 'zod';
import superjson from 'superjson';
import { consentTypes, ConsentType } from '../../helpers/consentConstants';

const consentObjectSchema = z.object(
  consentTypes.reduce((acc, type) => {
    acc[type] = z.boolean();
    return acc;
  }, {} as Record<ConsentType, z.ZodBoolean>)
);

export const schema = z.object({
  consents: consentObjectSchema,
  version: z.string().min(1, 'Version is required'),
});

export type InputType = z.infer<typeof schema>;
export type UpdateConsentInput = InputType;

export type OutputType = { success: boolean } | { error: string; details?: string };

export const postConsent = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/user/consent`, {
    method: 'POST',
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse(await result.text()) as any;
    throw new Error((errorObject?.error as string) || 'Failed to update consent');
  }
  return superjson.parse<OutputType>(await result.text());
};