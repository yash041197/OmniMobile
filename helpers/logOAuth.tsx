import { OAuthProviderType } from "./OAuthProvider";

type LogLevel = "info" | "warn" | "error";

const MAX_STACK_TRACE_LENGTH = 500;

/**
 * Safely processes an error object for logging.
 * It truncates stack traces and handles non-Error objects.
 * @param error - The error to process (type unknown).
 * @returns A structured error object for logging.
 */
function processError(error: unknown): Record<string, any> {
  if (error instanceof Error) {
    return {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack?.substring(0, MAX_STACK_TRACE_LENGTH),
      },
    };
  }
  try {
    return { error: JSON.stringify(error) };
  } catch {
    return { error: "Unserializable error object" };
  }
}

export interface LogOAuthEventParams {
  /** The severity level of the log event. */
  level: LogLevel;
  /** The specific stage of the OAuth flow (e.g., 'initiate_auth', 'exchange_code'). */
  stage: string;
  /** The name of the OAuth provider (e.g., 'google', 'apple'). */
  provider: OAuthProviderType | string;
  /** A descriptive message for the log event. */
  message: string;
  /** The ID of the user, if available. */
  userId?: number | null;
  /** The hashed state ID used for CSRF protection. Do not log the raw state. */
  stateId?: string;
  /** Additional structured metadata for context. Avoid logging sensitive information. */
  metadata?: Record<string, any>;
  /** The error object, if the event is an error. */
  error?: unknown;
}

/**
 * A centralized helper for structured OAuth event logging.
 * This function formats logs as a single JSON line for easy parsing and querying in log management systems.
 *
 * @example
 * logOAuthEvent({
 *   level: 'info',
 *   stage: 'initiate_auth',
 *   provider: 'google',
 *   userId: 123,
 *   stateId: 'hashed_state_string',
 *   message: 'User initiated Google OAuth flow.',
 *   metadata: { redirectUrl: '/settings' }
 * });
 *
 * @example
 * try {
 *   // ... some OAuth operation
 * } catch (e) {
 *   logOAuthEvent({
 *     level: 'error',
 *     stage: 'exchange_code',
 *     provider: 'google',
 *     message: 'Failed to exchange authorization code for tokens.',
 *     error: e
 *   });
 * }
 */
export function logOAuthEvent({
  level,
  stage,
  provider,
  message,
  userId,
  stateId,
  metadata = {},
  error,
}: LogOAuthEventParams): void {
  const logPayload: Record<string, any> = {
    timestamp: new Date().toISOString(),
    level,
    source: "oauth_flow",
    provider,
    stage,
    message,
    userId: userId ?? "N/A",
    stateId: stateId ?? "N/A",
    ...metadata,
  };

  if (error) {
    Object.assign(logPayload, processError(error));
  }

  const logLine = JSON.stringify(logPayload);

  switch (level) {
    case "info":
      console.info(logLine);
      break;
    case "warn":
      console.warn(logLine);
      break;
    case "error":
      console.error(logLine);
      break;
    default:
      console.log(logLine);
      break;
  }
}