/**
 * This file contains constants related to Google Calendar integration.
 * Using constants ensures a single source of truth for identifiers and other static values,
 * preventing typos and making the codebase easier to maintain.
 */

/**
 * The unique identifier for the Google Calendar provider used throughout the application,
 * especially in database records and for identifying the OAuth provider.
 */
export const GOOGLE_CALENDAR_PROVIDER = 'google_calendar';

/**
 * The provider identifier used for PostMessage communication in OAuth popup flows.
 * This is kept as 'google' for consistency with existing message handling.
 */
export const GOOGLE_CALENDAR_MESSAGE_PROVIDER = 'google';