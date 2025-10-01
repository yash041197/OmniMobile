import { db } from './db';
import { GoogleCalendarOAuthProvider } from './GoogleCalendarOAuthProvider';
import { GOOGLE_CALENDAR_PROVIDER } from './googleCalendarConstants';
import { Selectable } from 'kysely';
import { CalendarConnections } from './schema';
import { OAuthError } from './OAuthProvider';

// The redirect URI is not used for the refresh token flow, but the provider constructor requires it.
// We can pass a placeholder value. In a real-world scenario, this might be configured more robustly.
const DUMMY_REDIRECT_URI = 'postmessage';

// Define a more specific error for re-authentication needs
export class ReauthenticationRequiredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReauthenticationRequiredError';
  }
}

/**
 * Refreshes a Google Calendar OAuth token if it's expired or about to expire.
 *
 * @param connectionId The ID of the calendar connection to check and refresh.
 * @returns The updated calendar connection object.
 * @throws {Error} if the connection is not found or is not for Google Calendar.
 * @throws {ReauthenticationRequiredError} if the refresh token is invalid/revoked and the user needs to re-authenticate.
 */
export async function refreshGoogleCalendarToken(
  connectionId: number,
): Promise<Selectable<CalendarConnections>> {
  const connection = await db
    .selectFrom('calendarConnections')
    .selectAll()
    .where('id', '=', connectionId)
    .executeTakeFirst();

  if (!connection) {
    throw new Error(`Calendar connection with ID ${connectionId} not found.`);
  }

  if (connection.provider !== GOOGLE_CALENDAR_PROVIDER) {
    throw new Error(
      `Token refresh is only supported for Google Calendar, but provider was ${connection.provider}.`,
    );
  }

  // Check if token needs refreshing (expired or expires within 5 minutes)
  const fiveMinutesInMs = 5 * 60 * 1000;
  const expiresAt = connection.expiresAt ? new Date(connection.expiresAt).getTime() : 0;
  const needsRefresh = !connection.expiresAt || Date.now() >= expiresAt - fiveMinutesInMs;

  if (!needsRefresh) {
    console.log(`Token for connection ${connectionId} is still valid.`);
    return connection;
  }

  console.log(`Token for connection ${connectionId} requires refresh.`);

  if (!connection.refreshToken) {
    // If refresh is needed but there's no refresh token, user must re-authenticate.
    await db
      .updateTable('calendarConnections')
      .set({ isActive: false })
      .where('id', '=', connectionId)
      .execute();
    throw new ReauthenticationRequiredError(
      `Missing refresh token for connection ${connectionId}. User must re-authenticate.`,
    );
  }

  try {
    const oauthProvider = new GoogleCalendarOAuthProvider(DUMMY_REDIRECT_URI);
    const newTokens = await oauthProvider.refreshToken(connection.refreshToken);

    // Handle potentially undefined expiresIn with fallback (default to 1 hour)
    const expiresInSeconds = newTokens.expiresIn ?? 3600;
    const newExpiresAt = new Date(Date.now() + expiresInSeconds * 1000);

    const [updatedConnection] = await db
      .updateTable('calendarConnections')
      .set({
        accessToken: newTokens.accessToken,
        // Google doesn't always send a new refresh token, so only update if provided.
        refreshToken: newTokens.refreshToken ?? connection.refreshToken,
        expiresAt: newExpiresAt,
        isActive: true, // Ensure connection is marked as active after successful refresh
        updatedAt: new Date(),
      })
      .where('id', '=', connectionId)
      .returningAll()
      .execute();

    if (!updatedConnection) {
      // This should not happen if the initial fetch succeeded.
      throw new Error('Failed to update and retrieve the connection after token refresh.');
    }

    console.log(`Successfully refreshed token for connection ${connectionId}.`);
    return updatedConnection;
  } catch (error) {
    console.error(`Failed to refresh token for connection ${connectionId}:`, error);

    // Handle OAuth errors specifically
    if (error instanceof OAuthError) {
      // Check if this is an invalid_grant error by examining the error message
      // Google returns 'invalid_grant' when refresh token is invalid/revoked
      const isInvalidGrant = error.message.includes('invalid_grant') || 
                           error.message.includes('invalid or has been revoked') ||
                           error.message.includes('Token has been expired or revoked');
      
      if (isInvalidGrant) {
        console.log(`Refresh token invalid for connection ${connectionId}, deactivating connection`);
        // Deactivate the connection as it's no longer usable
        await db
          .updateTable('calendarConnections')
          .set({ isActive: false })
          .where('id', '=', connectionId)
          .execute();

        throw new ReauthenticationRequiredError(
          `Refresh token for connection ${connectionId} is invalid or has been revoked. User must re-authenticate.`,
        );
      }
    }

    // For other errors, re-throw them with proper error handling
    if (error instanceof Error) {
      throw new Error(`An unexpected error occurred during token refresh: ${error.message}`);
    }

    throw new Error('An unknown error occurred during token refresh.');
  }
}