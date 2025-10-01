import { z } from "zod";
import { oauthProviders } from "../../helpers/OAuthProvider";

export const schema = z.object({
  provider: z.enum(oauthProviders, {
    errorMap: () => ({ message: "Invalid OAuth provider" }),
  }),
});

export type InputType = z.infer<typeof schema>;

// This endpoint redirects, so no JSON response
export type OutputType = void;

// URL builder helper function
export const buildAuthorizeUrl = (params: { provider: string }): string => {
  const validatedInput = schema.parse(params);
  const url = `/_api/auth/oauth_authorize?provider=${encodeURIComponent(validatedInput.provider)}`;
  return url;
};

// Export URL builder for components to use for popup navigation
export const getAuthOauthAuthorizeUrl = (params: { provider: string }): string => {
  return buildAuthorizeUrl(params);
};

// Fixed OAuth flow with redirect: 'manual' for testing/SSR compatibility
export const getAuthOauthAuthorize = async (
  params: { provider: string },
  init?: RequestInit
): Promise<void> => {
  const url = buildAuthorizeUrl(params);

  const result = await fetch(url, {
    method: "GET",
    redirect: 'manual', // For testing/SSR compatibility
    ...init,
    headers: {
      ...(init?.headers ?? {}),
    },
  });

  // This endpoint redirects, so we don't return JSON
  // With redirect: 'manual', redirects return status 0
  if (!result.ok && result.status !== 0) {
    throw new Error(`OAuth authorization failed: ${result.statusText}`);
  }
};
