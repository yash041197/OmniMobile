import { db } from "./db";
import { logOAuthEvent } from "./logOAuth";
import { OAuthTokens, StandardUserData } from "./OAuthProvider";

interface GmailPostAuthHandlerParams {
  /** The OAuth tokens received from Google. */
  tokens: OAuthTokens;
  /** Standardized user data mapped from the provider. */
  standardUserData: StandardUserData;
  /** The ID of the authenticated Omni user. */
  userId: number;
}

/**
 * Handles Gmail-specific logic after a successful OAuth authentication.
 * This includes creating or updating the Gmail connection in the database
 * with the new tokens and enabling sync for new connections.
 *
 * @param {GmailPostAuthHandlerParams} params - The necessary data for handling the post-authentication flow.
 * @throws {Error} Throws an error if the database operation fails, which should be caught by the calling OAuth handler.
 */
export async function gmailPostAuthHandler({
  tokens,
  standardUserData,
  userId,
}: GmailPostAuthHandlerParams): Promise<void> {
  const stage = "gmail_post_auth_handler";
  const provider = "gmail";

  logOAuthEvent({
    level: "info",
    stage,
    provider,
    userId,
    message: "Starting Gmail post-authentication handling.",
    metadata: { email: standardUserData.email },
  });

  const { accessToken, refreshToken, expiresIn } = tokens;

  if (!accessToken) {
    logOAuthEvent({
      level: "error",
      stage,
      provider,
      userId,
      message: "Access token is missing from OAuth tokens.",
      metadata: { email: standardUserData.email },
    });
    throw new Error("Gmail post-auth failed: Missing access token.");
  }

  const tokenExpiresAt = expiresIn
    ? new Date(Date.now() + expiresIn * 1000)
    : null;

  try {
    await db
      .insertInto("gmailConnections")
      .values({
        userId,
        emailAddress: standardUserData.email,
        accessToken,
        refreshToken: refreshToken ?? null,
        tokenExpiresAt,
        lastRefreshedAt: new Date(),
        syncEnabled: true, // Enable sync by default for new connections
      })
      .onConflict((oc) =>
        oc.columns(["userId", "emailAddress"]).doUpdateSet({
          accessToken,
          // Only update refresh token if a new one is provided
          ...(refreshToken && { refreshToken }),
          tokenExpiresAt,
          lastRefreshedAt: new Date(),
          // Do not change syncEnabled on update, preserving user's preference
        })
      )
      .execute();

    logOAuthEvent({
      level: "info",
      stage,
      provider,
      userId,
      message: "Successfully created or updated Gmail connection.",
      metadata: { email: standardUserData.email },
    });
  } catch (error) {
    logOAuthEvent({
      level: "error",
      stage,
      provider,
      userId,
      message: "Failed to save Gmail connection to the database.",
      error,
      metadata: { email: standardUserData.email },
    });

    // Re-throw the error to be handled by the generic OAuth callback,
    // which might need to perform a transaction rollback.
    throw new Error(
      `Database operation failed during Gmail post-auth handling: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}