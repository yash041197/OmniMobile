import { db } from "../../../helpers/db";
import { getOAuthProvider } from "../../../helpers/getOAuthProvider";
import { GoogleCalendarOAuthProvider } from "../../../helpers/GoogleCalendarOAuthProvider";
import { createOAuthPopupResponseHtml } from "../../../helpers/oauthPopupMessage";
import {
  GOOGLE_CALENDAR_PROVIDER,
  GOOGLE_CALENDAR_MESSAGE_PROVIDER,
} from "../../../helpers/googleCalendarConstants";

import superjson from "superjson";

export async function handle(request: Request) {
  console.log("Google Calendar OAuth callback handler started");

  try {
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");

    if (!code || !state) {
      console.error("OAuth callback missing required parameters:", {
        code: !!code,
        state: !!state,
      });
      throw new Error("Missing code or state from OAuth provider.");
    }

    console.log("Validating OAuth state:", {
      state: state.substring(0, 8) + "...",
    });

    const oauthState = await db
      .selectFrom("oauthStates")
      .selectAll()
      .where("state", "=", state)
      .where("provider", "=", GOOGLE_CALENDAR_PROVIDER)
      .executeTakeFirst();

    if (!oauthState) {
      console.error("OAuth state not found in database");
      throw new Error("Invalid state. Please try connecting again.");
    }

    if (oauthState.expiresAt < new Date()) {
      console.error("OAuth state expired:", {
        expiresAt: oauthState.expiresAt,
      });
      await db.deleteFrom("oauthStates").where("state", "=", state).execute();
      throw new Error("Expired state. Please try connecting again.");
    }

    // Critical: Validate userId before proceeding
    if (oauthState.userId == null) {
      console.error("OAuth state has no associated user:", {
        stateId: oauthState.id,
      });
      throw new Error("Invalid OAuth state – no user associated");
    }

    // Capture userId in local constant to preserve non-null type across async boundaries
    const userId = oauthState.userId;

    console.log("OAuth state validated successfully:", {
      userId,
      stateId: oauthState.id,
    });

    const redirectUri = `${url.origin}/_api/calendar/google/callback`;
    const provider = getOAuthProvider(
      GOOGLE_CALENDAR_PROVIDER,
      redirectUri,
    ) as GoogleCalendarOAuthProvider;

    console.log("Exchanging authorization code for tokens");
    const tokens = await provider.exchangeCodeForTokens(code, redirectUri);

    // Validate required token fields
    if (!tokens.accessToken) {
      console.error("Token exchange returned invalid tokens:", {
        hasAccessToken: !!tokens.accessToken,
        hasRefreshToken: !!tokens.refreshToken,
      });
      throw new Error("Invalid tokens received from OAuth provider");
    }

    console.log("Fetching user info from Google");
    const userInfo = await provider.fetchUserInfo(tokens);
    const standardUserData = provider.mapUserData(userInfo);

    if (!standardUserData.email) {
      console.error("Google user info missing email:", {
        hasEmail: !!standardUserData.email,
      });
      throw new Error("Unable to retrieve user email from Google");
    }

    // Use primary calendar by default
    const calendarId = "primary";

    // Calculate token expiration with proper fallback
    const tokenExpirationMs = (tokens.expiresIn || 3600) * 1000;
    const expiresAt = new Date(Date.now() + tokenExpirationMs);

    console.log("Storing calendar connection in database with transaction");

    // Use database transaction to ensure atomicity
    await db.transaction().execute(async (trx) => {
      // Clean up the OAuth state first
      await trx
        .deleteFrom("oauthStates")
        .where("id", "=", oauthState.id)
        .execute();

      // Insert or update calendar connection
      await trx
        .insertInto("calendarConnections")
        .values({
          userId: userId,
          provider: GOOGLE_CALENDAR_PROVIDER,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          expiresAt: expiresAt,
          calendarId: calendarId,
          calendarName: standardUserData.email,
        })
        .onConflict((oc) =>
          oc.columns(["userId", "provider", "calendarId"]).doUpdateSet({
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            expiresAt: expiresAt,
            calendarId: calendarId,
            calendarName: standardUserData.email,
            updatedAt: new Date(),
          }),
        )
        .execute();
    });

    console.log("Calendar connection stored successfully:", {
      userId,
      provider: GOOGLE_CALENDAR_PROVIDER,
      calendarId: calendarId,
      email: standardUserData.email,
    });

    // Return HTML response that posts success message to popup opener
    const successMessage = createOAuthPopupResponseHtml({
      type: "OAUTH_TOKEN_SUCCESS",
      provider: GOOGLE_CALENDAR_MESSAGE_PROVIDER,
      token: tokens.accessToken,
    });

    return new Response(successMessage, {
      status: 200,
      headers: {
        "Content-Type": "text/html",
      },
    });
  } catch (error) {
    console.error("Google Calendar OAuth callback error:", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
    });

    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";

    // Return HTML response that posts error message to popup opener
    const errorResponse = createOAuthPopupResponseHtml({
      type: "OAUTH_ERROR",
      provider: GOOGLE_CALENDAR_MESSAGE_PROVIDER,
      error: {
        message: `Failed to connect Google Calendar: ${errorMessage}`,
        code:
          error instanceof Error && "code" in error
            ? String(error.code)
            : undefined,
        details:
          error instanceof Error && "details" in error
            ? String(error.details)
            : undefined,
      },
    });

    return new Response(errorResponse, {
      status: 200,
      headers: {
        "Content-Type": "text/html",
      },
    });
  }
}
