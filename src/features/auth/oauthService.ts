import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { env } from '@/core/config/env';
import { AppError } from '@/core/errors/AppError';
import { CalendarProvider } from '@/core/types/calendar';
import { OAuthSession } from './types';

WebBrowser.maybeCompleteAuthSession();

const redirectUri = AuthSession.makeRedirectUri({ scheme: 'aimeetings' });

const configs = {
  google: {
    authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenEndpoint: 'https://oauth2.googleapis.com/token',
    clientId: env.googleClientId,
    scopes: ['openid', 'profile', 'email', 'https://www.googleapis.com/auth/calendar.readonly'],
    extraParams: { access_type: 'offline', prompt: 'consent' }
  },
  microsoft: {
    authorizationEndpoint: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenEndpoint: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    clientId: env.microsoftClientId,
    scopes: ['openid', 'profile', 'offline_access', 'User.Read', 'Calendars.Read'],
    extraParams: {}
  }
} satisfies Record<CalendarProvider, {
  authorizationEndpoint: string;
  tokenEndpoint: string;
  clientId: string;
  scopes: string[];
  extraParams: Record<string, string>;
}>;

export const signInWithProvider = async (provider: CalendarProvider): Promise<OAuthSession> => {
  const config = configs[provider];
  if (!config.clientId) throw new AppError(`${provider} client id is not configured.`, 'auth.missing_client_id');

  const request = new AuthSession.AuthRequest({
    clientId: config.clientId,
    scopes: config.scopes,
    redirectUri,
    responseType: AuthSession.ResponseType.Code,
    usePKCE: true,
    extraParams: config.extraParams
  });

  const discovery = {
    authorizationEndpoint: config.authorizationEndpoint,
    tokenEndpoint: config.tokenEndpoint
  };

  const response = await request.promptAsync(discovery);
  if (response.type !== 'success' || !response.params.code) {
    throw new AppError('Authentication was cancelled or failed.', 'auth.cancelled');
  }

  const tokenResponse = await AuthSession.exchangeCodeAsync(
    {
      clientId: config.clientId,
      code: response.params.code,
      redirectUri,
      extraParams: { code_verifier: request.codeVerifier ?? '' }
    },
    discovery
  );

  return {
    provider,
    accessToken: tokenResponse.accessToken,
    refreshToken: tokenResponse.refreshToken,
    expiresAt: tokenResponse.expiresIn ? Date.now() + tokenResponse.expiresIn * 1000 : undefined,
    scopes: config.scopes
  };
};

export const refreshOAuthSession = async (session: OAuthSession): Promise<OAuthSession> => {
  if (!session.refreshToken) return session;
  if (session.expiresAt && session.expiresAt - Date.now() > 60_000) return session;

  const config = configs[session.provider];
  const tokenResponse = await AuthSession.refreshAsync(
    { clientId: config.clientId, refreshToken: session.refreshToken },
    { tokenEndpoint: config.tokenEndpoint }
  );

  return {
    ...session,
    accessToken: tokenResponse.accessToken,
    refreshToken: tokenResponse.refreshToken ?? session.refreshToken,
    expiresAt: tokenResponse.expiresIn ? Date.now() + tokenResponse.expiresIn * 1000 : undefined
  };
};
