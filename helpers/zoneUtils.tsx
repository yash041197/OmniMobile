import { toZonedTime } from 'date-fns-tz';
import { parseISO } from 'date-fns';

/**
 * Detects and returns the user's IANA timezone identifier from the browser.
 * This uses the Intl.DateTimeFormat API, which is widely supported.
 * @returns {string} The user's timezone name (e.g., "Europe/London").
 */
export function getUserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch (e) {
    console.error("Could not determine user timezone, falling back to UTC.", e);
    return 'UTC';
  }
}

/**
 * Converts a UTC date/time to the user's local timezone.
 * This function is crucial for correctly displaying event times from the database,
 * which are stored in UTC, in the user's local time.
 *
 * It takes a Date object or an ISO 8601 string (assumed to be in UTC) and
 * returns a new Date object that represents the same moment in time, but its
 * local time methods (like getHours(), toString()) will reflect the user's timezone.
 *
 * @param utcDate - The date to convert, either as a Date object or an ISO string. Can be null or undefined.
 * @returns {Date | null} A new Date object adjusted for the local timezone, or null if the input was nullish.
 */
export function toLocal(utcDate: Date | string | null | undefined): Date | null {
  if (!utcDate) {
    return null;
  }

  try {
    const dateToConvert = typeof utcDate === 'string' ? parseISO(utcDate) : utcDate;

    if (isNaN(dateToConvert.getTime())) {
      console.error("toLocal received an invalid date:", utcDate);
      return null;
    }

    const timeZone = getUserTimeZone();
    return toZonedTime(dateToConvert, timeZone);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Failed to convert date "${utcDate}" to local time:`, error.message);
    } else {
      console.error(`An unknown error occurred while converting date "${utcDate}" to local time`);
    }
    // Return the original parsed date as a fallback to prevent crashes
    return utcDate instanceof Date ? utcDate : parseISO(utcDate as string);
  }
}