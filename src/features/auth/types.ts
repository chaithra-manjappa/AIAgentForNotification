import { CalendarProvider } from '@/core/types/calendar';

export type OAuthSession = {
  provider: CalendarProvider;
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  scopes: string[];
};

export type AuthState = {
  sessions: Partial<Record<CalendarProvider, OAuthSession>>;
  hydrated: boolean;
  setSession: (session: OAuthSession) => Promise<void>;
  removeSession: (provider: CalendarProvider) => Promise<void>;
  hydrate: () => Promise<void>;
};
