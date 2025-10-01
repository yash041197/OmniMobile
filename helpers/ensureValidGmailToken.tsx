import { db } from "./db";
import { GMAIL_PROVIDER } from "./gmailConstants";
import { GmailOAuthProvider } from "./GmailOAuthProvider";
import { getBaseUrl } from "./getBaseUrl";
import { logOAuthEvent } from "./logOAuth";

export interface GmailTokens {
  accessToken: string;
  refreshToken: string | null;
  connectionId: number;
  emailAddress: string;
  historyId: string | null;
}

export async function ensureValidGmailToken(userId: number): Promise<GmailTokens> {
  // Get the user's Gmail connection
  const connection = await db
    .selectFrom("gmailConnections")
    .selectAll()
    .where("userId", "=", userId)
    .where("syncEnabled", "=", true)
    .executeTakeFirst();

  if (!connection) {
    logOAuthEvent({
      level: 'warn',
      stage: 'token_validation',
      provider: 'gmail',
      userId,
      message: 'No active Gmail connection found for user'
    });
    throw new Error("No active Gmail connection found. Please connect your Gmail account first.");
  }

  // If we don't have a refresh token, we can't refresh, so return what we have
  if (!connection.refreshToken) {
    logOAuthEvent({
      level: 'warn',
      stage: 'token_validation',
      provider: 'gmail',
      userId,
      message: 'No refresh token available for Gmail connection',
      metadata: { connectionId: connection.id }
    });
    return {
      accessToken: connection.accessToken,
      refreshToken: connection.refreshToken,
      connectionId: connection.id,
      emailAddress: connection.emailAddress,
      historyId: connection.historyId?.toString() || null,
    };
  }

  let finalAccessToken = connection.accessToken;
  let finalRefreshToken = connection.refreshToken;

  // Check if we need to refresh the token
  const needsRefresh = shouldRefreshToken(connection.tokenExpiresAt, connection.createdAt);
  
  if (needsRefresh) {
    try {
      logOAuthEvent({
        level: 'info',
        stage: 'token_refresh',
        provider: 'gmail',
        userId,
        message: 'Gmail token needs refresh - attempting refresh',
        metadata: { 
          connectionId: connection.id,
          tokenExpiresAt: connection.tokenExpiresAt?.toISOString(),
          isLegacyRecord: !connection.tokenExpiresAt
        }
      });
      
      // Create a dummy request object for getBaseUrl - we need this for the provider
      // but the refresh flow doesn't actually need the redirect URI
      const dummyRequest = new Request('https://example.com');
      const baseUrl = getBaseUrl(dummyRequest);
      const redirectUri = `${baseUrl}/auth/gmail/callback`;
      
      const gmailProvider = new GmailOAuthProvider(redirectUri);
      const refreshedTokens = await gmailProvider.refreshToken(connection.refreshToken);
      
      // Calculate new expiry time
      const newExpiresAt = refreshedTokens.expiresAt 
        ? new Date(refreshedTokens.expiresAt)
        : new Date(Date.now() + 3600 * 1000); // Default to 1 hour if not provided
      
      // Update the database with the new tokens and timestamps
      await db
        .updateTable("gmailConnections")
        .set({
          accessToken: refreshedTokens.accessToken,
          // Google may not always return a new refresh token, so keep the old one if needed
          refreshToken: refreshedTokens.refreshToken || connection.refreshToken,
          tokenExpiresAt: newExpiresAt,
          lastRefreshedAt: new Date(),
        })
        .where("id", "=", connection.id)
        .execute();
      
      finalAccessToken = refreshedTokens.accessToken;
      finalRefreshToken = refreshedTokens.refreshToken || connection.refreshToken;
      
      logOAuthEvent({
        level: 'info',
        stage: 'token_refresh',
        provider: 'gmail',
        userId,
        message: 'Successfully refreshed Gmail tokens',
        metadata: { 
          connectionId: connection.id,
          newExpiresAt: newExpiresAt.toISOString()
        }
      });
    } catch (error) {
      logOAuthEvent({
        level: 'error',
        stage: 'token_refresh',
        provider: 'gmail',
        userId,
        message: 'Failed to refresh Gmail token',
        error,
        metadata: { connectionId: connection.id }
      });
      
      if (error instanceof Error && error.message.includes('invalid_grant')) {
        // Refresh token is invalid/expired - disable sync and require reconnection
        await db
          .updateTable("gmailConnections")
          .set({ syncEnabled: false })
          .where("id", "=", connection.id)
          .execute();
        
        logOAuthEvent({
          level: 'warn',
          stage: 'token_refresh',
          provider: 'gmail',
          userId,
          message: 'Gmail refresh token invalid - disabled sync for connection',
          metadata: { connectionId: connection.id }
        });
        
        throw new Error(
          "Gmail authorization has expired. Please reconnect your Gmail account to continue syncing."
        );
      }
      
      // For other errors, we'll try to use the existing token and let the calling code handle any auth failures
      logOAuthEvent({
        level: 'warn',
        stage: 'token_refresh',
        provider: 'gmail',
        userId,
        message: 'Using existing Gmail token despite refresh failure',
        metadata: { connectionId: connection.id }
      });
    }
  } else {
    logOAuthEvent({
      level: 'info',
      stage: 'token_validation',
      provider: 'gmail',
      userId,
      message: 'Gmail token is still valid, no refresh needed',
      metadata: { 
        connectionId: connection.id,
        tokenExpiresAt: connection.tokenExpiresAt?.toISOString()
      }
    });
  }

  return {
    accessToken: finalAccessToken,
    refreshToken: finalRefreshToken,
    connectionId: connection.id,
    emailAddress: connection.emailAddress,
    historyId: connection.historyId?.toString() || null,
  };
}

/**
 * Determines if a Gmail token needs to be refreshed.
 * Uses tokenExpiresAt if available, otherwise falls back to legacy behavior.
 * Refreshes 5 minutes before expiry to prevent race conditions.
 */
function shouldRefreshToken(tokenExpiresAt: Date | null, createdAt: Date | null): boolean {
  const fiveMinutesInMs = 5 * 60 * 1000;
  const currentTime = Date.now();
  
  if (tokenExpiresAt) {
    // Use accurate expiry time - refresh 5 minutes before expiry
    const refreshThreshold = tokenExpiresAt.getTime() - fiveMinutesInMs;
    return currentTime >= refreshThreshold;
  }
  
  // Legacy behavior for records without tokenExpiresAt
  if (createdAt) {
    // Assume tokens expire after 1 hour, refresh after 50 minutes to be safe
    const fiftyMinutesInMs = 50 * 60 * 1000;
    const connectionAge = currentTime - createdAt.getTime();
    return connectionAge > fiftyMinutesInMs;
  }
  
  // If we have neither timestamp, assume we need to refresh
  return true;
}