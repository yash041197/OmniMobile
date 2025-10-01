import { Selectable } from 'kysely';
import { db } from './db';
import { CalendarConnections } from './schema';
import { GOOGLE_CALENDAR_PROVIDER } from './googleCalendarConstants';
import { refreshGoogleCalendarToken, ReauthenticationRequiredError } from './refreshGoogleCalendarToken';

// Type alias for clarity, matching the type returned by Kysely queries.
export type CalendarConnection = Selectable<CalendarConnections>;

/**
 * Ensures a user's Google Calendar connection has a valid, non-expired access token.
 * It fetches the user's primary Google Calendar connection and automatically refreshes the token
 * if it's expired or about to expire using the `refreshGoogleCalendarToken` helper.
 * This function should be called before making any API calls to Google Calendar.
 *
 * @param userId The ID of the user whose token needs to be validated.
 * @returns A promise that resolves to the calendar connection with a valid access token.
 * @throws {Error} if no Google Calendar connection is found for the user.
 * @throws {ReauthenticationRequiredError} if the refresh token is invalid and the user must re-authenticate. This should be caught in the UI to prompt the user to reconnect their calendar.
 */
export async function ensureValidGoogleCalendarToken(userId: number): Promise<CalendarConnection> {
  console.log(`Ensuring valid Google Calendar token for user ID: ${userId}`);

  // Find the user's Google Calendar connection.
  // We assume a user has at most one connection per provider.
  // We order by `createdAt` descending to get the most recent one if multiple exist.
  const connection = await db
    .selectFrom('calendarConnections')
    .selectAll()
    .where('userId', '=', userId)
    .where('provider', '=', GOOGLE_CALENDAR_PROVIDER)
    .orderBy('createdAt', 'desc')
    .executeTakeFirst();

  if (!connection) {
    console.error(`No Google Calendar connection found for user ID: ${userId}`);
    throw new Error('No Google Calendar connection found for this user.');
  }

  try {
    // The refreshGoogleCalendarToken helper contains the logic to check for expiration
    // and perform the refresh if necessary. It will return the original connection
    // if the token is still valid.
    const validConnection = await refreshGoogleCalendarToken(connection.id);
    return validConnection;
  } catch (error) {
    // Re-throw the error to be handled by the calling function.
    // This allows the UI to react to specific errors like ReauthenticationRequiredError.
    console.error(`Error ensuring valid token for connection ${connection.id}:`, error);
    throw error;
  }
}