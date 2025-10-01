/**
 * This file contains constants related to Gmail integration.
 * Using constants ensures a single source of truth for identifiers and other static values,
 * preventing typos and making the codebase easier to maintain.
 */

/**
 * The unique identifier for the Gmail provider used throughout the application,
 * especially in database records and for identifying the OAuth provider.
 */
export const GMAIL_PROVIDER = 'gmail' as const;

/**
 * The provider identifier used for PostMessage communication in OAuth popup flows.
 * This matches the GMAIL_PROVIDER for consistency throughout the Gmail integration.
 */
export const GMAIL_MESSAGE_PROVIDER = 'gmail' as const;

/**
 * An array of OAuth scopes required for the application to access Gmail APIs.
 * These scopes define the permissions requested from the user during the OAuth flow.
 * - `https://www.googleapis.com/auth/gmail.readonly`: Read all resources and their metadata—no write operations.
 * - `https://www.googleapis.com/auth/userinfo.email`: View your email address.
 * - `https://www.googleapis.com/auth/userinfo.profile`: See your personal info, including any personal info you've made publicly available.
 */
export const GMAIL_SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
] as const;