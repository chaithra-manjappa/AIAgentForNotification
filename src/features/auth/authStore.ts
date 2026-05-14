import { create } from 'zustand';
import { secureStorage } from '@/core/storage/secureStorage';
import { CalendarProvider } from '@/core/types/calendar';
import { AuthState, OAuthSession } from './types';

const STORAGE_KEY = 'oauth_sessions_v1';

export const useAuthStore = create<AuthState>((set, get) => ({
  sessions: {},
  hydrated: false,
  async setSession(session: OAuthSession) {
    const sessions = { ...get().sessions, [session.provider]: session };
    await secureStorage.set(STORAGE_KEY, sessions);
    set({ sessions });
  },
  async removeSession(provider: CalendarProvider) {
    const sessions = { ...get().sessions };
    delete sessions[provider];
    await secureStorage.set(STORAGE_KEY, sessions);
    set({ sessions });
  },
  async hydrate() {
    const sessions = await secureStorage.get<Partial<Record<CalendarProvider, OAuthSession>>>(STORAGE_KEY);
    set({ sessions: sessions ?? {}, hydrated: true });
  }
}));
