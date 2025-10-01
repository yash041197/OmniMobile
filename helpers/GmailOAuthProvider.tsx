import {
  OAuthProviderInterface,
  OAuthTokens,
  StandardUserData,
  OAuthError,
} from './OAuthProvider';
import { GOOGLE_CLIENT_ID } from './_publicConfigs';
import { GMAIL_PROVIDER, GMAIL_SCOPES } from './gmailConstants';
import { logOAuthEvent } from './logOAuth';

export class GmailOAuthProvider implements OAuthProviderInterface {
  name = 'gmail' as const;
  clientId: string;
  clientSecret: string;
  authUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
  tokenUrl = 'https://oauth2.googleapis.com/token';
  userInfoUrl = 'https://www.googleapis.com/oauth2/v3/userinfo';
  scopes = GMAIL_SCOPES.join(' ');
  redirectUri: string;

  constructor(redirectUri: string) {
    this.redirectUri = redirectUri;
    
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    
    if (!GOOGLE_CLIENT_ID) {
      throw new Error('Gmail OAuth not configured: GOOGLE_CLIENT_ID is missing from public configs');
    }
    
    if (!clientSecret) {
      throw new Error('Gmail OAuth not configured: GOOGLE_CLIENT_SECRET environment variable is missing');
    }
    
    this.clientId = GOOGLE_CLIENT_ID;
    this.clientSecret = clientSecret;
  }

  generateAuthorizationUrl(state: string) {
    const url = new URL(this.authUrl);
    url.searchParams.set('client_id', this.clientId);
    url.searchParams.set('redirect_uri', this.redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', this.scopes);
    url.searchParams.set('state', state);
    url.searchParams.set('access_type', 'offline'); // To get a refresh token
    url.searchParams.set('prompt', 'consent'); // To ensure refresh token is always sent

    logOAuthEvent({
      level: 'info',
      stage: 'generate_auth_url',
      provider: this.name,
      message: 'Generated Gmail OAuth authorization URL',
      metadata: { 
        scopes: this.scopes,
        hasPKCE: false 
      }
    });

    return { url: url.toString(), codeVerifier: '' };
  }

  async exchangeCodeForTokens(
    code: string,
    redirectUri: string,
    codeVerifier?: string
  ): Promise<OAuthTokens> {
    const body = new URLSearchParams({
      code,
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    });

    try {
      const response = await fetch(this.tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      if (!response.ok) {
        const errorData = await response.json();
        logOAuthEvent({
          level: 'error',
          stage: 'exchange_code',
          provider: this.name,
          message: 'Failed to exchange authorization code for tokens',
          error: errorData,
          metadata: { 
            statusCode: response.status,
            hasPKCE: false 
          }
        });
        
        throw new OAuthError(
          'TOKEN_EXCHANGE_FAILED',
          `Failed to exchange code for tokens: ${errorData.error_description || response.statusText}`,
          this.name,
          errorData
        );
      }

      const tokens = await response.json();
      
      // Calculate token expiry time
      const expiresAt = tokens.expires_in 
        ? new Date(Date.now() + tokens.expires_in * 1000)
        : null;

      logOAuthEvent({
        level: 'info',
        stage: 'exchange_code',
        provider: this.name,
        message: 'Successfully exchanged authorization code for tokens',
        metadata: { 
          hasRefreshToken: !!tokens.refresh_token,
          expiresIn: tokens.expires_in,
          expiresAt: expiresAt?.toISOString(),
          scope: tokens.scope,
          hasPKCE: false
        }
      });

      return {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresIn: tokens.expires_in,
        scope: tokens.scope,
        tokenType: tokens.token_type,
        expiresAt: expiresAt?.toISOString(),
      };
    } catch (error) {
      if (error instanceof OAuthError) {
        throw error;
      }
      
      logOAuthEvent({
        level: 'error',
        stage: 'exchange_code',
        provider: this.name,
        message: 'Network error during token exchange',
        error,
        metadata: { hasPKCE: false }
      });
      
      throw new OAuthError(
        'NETWORK_ERROR',
        `Network error during token exchange: ${error instanceof Error ? error.message : 'Unknown error'}`,
        this.name,
        error
      );
    }
  }

  async fetchUserInfo(tokens: OAuthTokens): Promise<any> {
    try {
      const response = await fetch(this.userInfoUrl, {
        headers: { Authorization: `Bearer ${tokens.accessToken}` },
      });

      if (!response.ok) {
        const errorData = await response.json();
        logOAuthEvent({
          level: 'error',
          stage: 'fetch_user_info',
          provider: this.name,
          message: 'Failed to fetch user information',
          error: errorData,
          metadata: { statusCode: response.status }
        });
        
        throw new OAuthError(
          'USER_INFO_FETCH_FAILED',
          `Failed to fetch user info: ${errorData.error?.message || response.statusText}`,
          this.name,
          errorData
        );
      }

      const userInfo = await response.json();
      
      logOAuthEvent({
        level: 'info',
        stage: 'fetch_user_info',
        provider: this.name,
        message: 'Successfully fetched user information',
        metadata: { 
          hasEmail: !!userInfo.email,
          hasName: !!userInfo.name,
          hasAvatar: !!userInfo.picture
        }
      });

      return userInfo;
    } catch (error) {
      if (error instanceof OAuthError) {
        throw error;
      }
      
      logOAuthEvent({
        level: 'error',
        stage: 'fetch_user_info',
        provider: this.name,
        message: 'Network error while fetching user information',
        error
      });
      
      throw new OAuthError(
        'NETWORK_ERROR',
        `Network error while fetching user info: ${error instanceof Error ? error.message : 'Unknown error'}`,
        this.name,
        error
      );
    }
  }

  mapUserData(userInfo: any): StandardUserData {
    return {
      providerUserId: userInfo.sub,
      email: userInfo.email,
      displayName: userInfo.name || userInfo.email,
      avatarUrl: userInfo.picture || null,
    };
  }

  async refreshToken(refreshToken: string): Promise<OAuthTokens> {
    // Remove redirect_uri as Google ignores it in token refresh and it can cause mismatch errors
    const body = new URLSearchParams({
      client_id: this.clientId,
      client_secret: this.clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    });

    try {
      const response = await fetch(this.tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      if (!response.ok) {
        const errorData = await response.json();
        logOAuthEvent({
          level: 'error',
          stage: 'refresh_token',
          provider: this.name,
          message: 'Failed to refresh access token',
          error: errorData,
          metadata: { statusCode: response.status }
        });
        
        throw new OAuthError(
          'TOKEN_EXCHANGE_FAILED',
          `Failed to refresh token: ${errorData.error_description || response.statusText}`,
          this.name,
          errorData
        );
      }

      const tokens = await response.json();
      
      // Calculate token expiry time
      const expiresAt = tokens.expires_in 
        ? new Date(Date.now() + tokens.expires_in * 1000)
        : null;

      logOAuthEvent({
        level: 'info',
        stage: 'refresh_token',
        provider: this.name,
        message: 'Successfully refreshed access token',
        metadata: { 
          expiresIn: tokens.expires_in,
          expiresAt: expiresAt?.toISOString(),
          scope: tokens.scope
        }
      });

      return {
        accessToken: tokens.access_token,
        refreshToken: refreshToken, // Google doesn't always return a new refresh token
        expiresIn: tokens.expires_in,
        scope: tokens.scope,
        tokenType: tokens.token_type,
        expiresAt: expiresAt?.toISOString(),
      };
    } catch (error) {
      if (error instanceof OAuthError) {
        throw error;
      }
      
      logOAuthEvent({
        level: 'error',
        stage: 'refresh_token',
        provider: this.name,
        message: 'Network error during token refresh',
        error
      });
      
      throw new OAuthError(
        'NETWORK_ERROR',
        `Network error during token refresh: ${error instanceof Error ? error.message : 'Unknown error'}`,
        this.name,
        error
      );
    }
  }
}