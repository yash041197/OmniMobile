import {
  OAuthProviderType,
  OAuthTokens,
  StandardUserData,
} from "./OAuthProvider";
import { gmailPostAuthHandler } from "./gmailPostAuthHandler";
import { logOAuthEvent } from "./logOAuth";

/**
 * Defines the parameters required by any post-authentication handler.
 * This ensures a consistent interface across all provider-specific logic.
 */
export interface PostAuthHandlerParams {
  /** The OAuth tokens received from the provider. */
  tokens: OAuthTokens;
  /** Standardized user data mapped from the provider. */
  standardUserData: StandardUserData;
  /** The ID of the authenticated Omni user. */
  userId: number;
}

/**
 * Defines the function signature for a post-authentication handler.
 * Handlers are async and should throw an error on failure to allow for
 * transaction rollbacks in the calling function.
 */
export type PostAuthHandler = (
  params: PostAuthHandlerParams
) => Promise<void>;

/**
 * A registry mapping OAuth provider names to their specific post-authentication handlers.
 * This allows for modular, provider-specific logic to be executed after a successful
 * authentication without cluttering the main OAuth callback handler.
 *
 * To add a new handler, create a function that implements the `PostAuthHandler`
 * interface and add it to this registry with the corresponding provider key.
 */
const postAuthHandlerRegistry: Partial<Record<OAuthProviderType, PostAuthHandler>> = {
  gmail: gmailPostAuthHandler,
  // Future providers like 'google_calendar' or 'outlook' can be added here.
  // e.g., google_calendar: googleCalendarPostAuthHandler,
};

/**
 * Looks up and executes the post-authentication handler for a given OAuth provider.
 * If no handler is registered for the provider, it logs an informational message and
 * completes successfully, as not all providers require post-auth logic.
 *
 * @param {OAuthProviderType} provider - The name of the OAuth provider.
 * @param {PostAuthHandlerParams} params - The parameters to pass to the handler.
 * @throws {Error} Re-throws any errors from the handler to be caught by the caller,
 *                 which is responsible for managing database transactions.
 */
export async function executePostAuthHandler(
  provider: OAuthProviderType,
  params: PostAuthHandlerParams
): Promise<void> {
  const handler = postAuthHandlerRegistry[provider];

  if (!handler) {
    logOAuthEvent({
      level: "info",
      stage: "post_auth_handler_execution",
      provider,
      userId: params.userId,
      message: `No post-authentication handler registered for provider '${provider}'. Skipping.`,
    });
    return;
  }

  logOAuthEvent({
    level: "info",
    stage: "post_auth_handler_execution",
    provider,
    userId: params.userId,
    message: `Executing post-authentication handler for provider '${provider}'.`,
  });

  try {
    await handler(params);
  } catch (error) {
    // The specific handler is responsible for detailed logging.
    // Here, we re-throw the error to allow the calling OAuth handler
    // to perform necessary cleanup, like a transaction rollback.
    console.error(
      `Post-authentication handler for provider '${provider}' failed.`
    );
    throw error;
  }
}