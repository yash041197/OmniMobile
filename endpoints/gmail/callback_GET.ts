import { db } from '../../helpers/db';
import { getOAuthProvider } from '../../helpers/getOAuthProvider';
import { GmailOAuthProvider } from '../../helpers/GmailOAuthProvider';
import { createOAuthPopupResponseHtml } from '../../helpers/oauthPopupMessage';
import {
  GMAIL_PROVIDER,
  GMAIL_MESSAGE_PROVIDER } from
'../../helpers/gmailConstants';

import superjson from "superjson";

export async function handle(request: Request) {
  console.log("Gmail OAuth callback handler started");

  try {
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");

    if (!code || !state) {
      console.error("OAuth callback missing required parameters:", {
        code: !!code,
        state: !!state
      });
      throw new Error("Missing code or state from OAuth provider.");
    }

    console.log("Validating OAuth state:", {
      state: state.substring(0, 8) + "..."
    });

    const oauthState = await db.
    selectFrom("oauthStates").
    selectAll().
    where("state", "=", state).
    where("provider", "=", GMAIL_PROVIDER).
    executeTakeFirst();

    if (!oauthState) {
      console.error("OAuth state not found in database for Gmail provider");
      throw new Error("Invalid state. Please try connecting again.");
    }

    if (oauthState.expiresAt < new Date()) {
      console.error("OAuth state expired:", {
        expiresAt: oauthState.expiresAt
      });
      await db.deleteFrom("oauthStates").where("state", "=", state).execute();
      throw new Error("Expired state. Please try connecting again.");
    }

    if (oauthState.userId == null) {
      console.error("OAuth state has no associated user:", {
        stateId: oauthState.id
      });
      throw new Error("Invalid OAuth state – no user associated");
    }

    const userId = oauthState.userId;

    console.log("OAuth state validated successfully for Gmail:", {
      userId,
      stateId: oauthState.id
    });

    const redirectUri = `${url.origin}/_api/gmail/callback`;
    const provider = getOAuthProvider(
      GMAIL_PROVIDER,
      redirectUri
    ) as GmailOAuthProvider;

    console.log("Exchanging authorization code for tokens for Gmail");
    const tokens = await provider.exchangeCodeForTokens(code, redirectUri);

    if (!tokens.accessToken) {
      console.error("Token exchange returned invalid tokens:", {
        hasAccessToken: !!tokens.accessToken,
        hasRefreshToken: !!tokens.refreshToken
      });
      throw new Error("Invalid tokens received from OAuth provider");
    }

    console.log("Fetching user info from Google for Gmail");
    const userInfo = await provider.fetchUserInfo(tokens);
    const standardUserData = provider.mapUserData(userInfo);

    if (!standardUserData.email) {
      console.error("Google user info missing email:", {
        hasEmail: !!standardUserData.email
      });
      throw new Error("Unable to retrieve user email from Google");
    }

    const tokenExpiresAt = tokens.expiresAt ? new Date(tokens.expiresAt) : null;

    console.log("Storing Gmail connection in database with transaction");

    await db.transaction().execute(async (trx) => {
      await trx.
      deleteFrom("oauthStates").
      where("id", "=", oauthState.id).
      execute();

      await trx.
      insertInto("gmailConnections").
      values({
        userId: userId,
        emailAddress: standardUserData.email!,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        tokenExpiresAt: tokenExpiresAt,
        lastRefreshedAt: new Date(),
        syncEnabled: true
      }).
      onConflict((oc) =>
      oc.columns(["userId", "emailAddress"]).doUpdateSet({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        tokenExpiresAt: tokenExpiresAt,
        lastRefreshedAt: new Date(),
        syncEnabled: true
      })
      ).
      execute();
    });

    console.log("Gmail connection stored successfully:", {
      userId,
      email: standardUserData.email
    });

    const successMessage = createOAuthPopupResponseHtml({
      type: "OAUTH_TOKEN_SUCCESS",
      provider: GMAIL_MESSAGE_PROVIDER,
      token: tokens.accessToken
    });

    return new Response(successMessage, {
      status: 200,
      headers: {
        "Content-Type": "text/html"
      }
    });
  } catch (error) {
    console.error("Gmail OAuth callback error:", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString()
    });

    const errorMessage =
    error instanceof Error ? error.message : "An unexpected error occurred";

    const errorResponse = createOAuthPopupResponseHtml({
      type: "OAUTH_ERROR",
      provider: GMAIL_MESSAGE_PROVIDER,
      error: {
        message: `Failed to connect Gmail: ${errorMessage}`,
        code:
        error instanceof Error && "code" in error ?
        String(error.code) :
        undefined,
        details:
        error instanceof Error && "details" in error ?
        String(error.details) :
        undefined
      }
    });

    return new Response(errorResponse, {
      status: 200,
      headers: {
        "Content-Type": "text/html"
      }
    });
  }
}