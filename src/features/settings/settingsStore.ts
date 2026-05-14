import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type SettingsState = {
  reminderMinutesBefore: number;
  notificationsEnabled: boolean;
  aiEnabled: boolean;
  dailyDigestEnabled: boolean;
  hydrated: boolean;
  setReminderMinutesBefore: (minutes: number) => Promise<void>;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
  setAiEnabled: (enabled: boolean) => Promise<void>;
  setDailyDigestEnabled: (enabled: boolean) => Promise<void>;
  hydrate: () => Promise<void>;
};

const STORAGE_KEY = 'settings_v1';
const defaults = {
  reminderMinutesBefore: 5,
  notificationsEnabled: true,
  aiEnabled: true,
  dailyDigestEnabled: true
};

const persist = async (state: Pick<SettingsState, keyof typeof defaults>) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...defaults,
  hydrated: false,
  async setReminderMinutesBefore(reminderMinutesBefore) {
    const next = { ...get(), reminderMinutesBefore };
    await persist(next);
    set({ reminderMinutesBefore });
  },
  async setNotificationsEnabled(notificationsEnabled) {
    const next = { ...get(), notificationsEnabled };
    await persist(next);
    set({ notificationsEnabled });
  },
  async setAiEnabled(aiEnabled) {
    const next = { ...get(), aiEnabled };
    await persist(next);
    set({ aiEnabled });
  },
  async setDailyDigestEnabled(dailyDigestEnabled) {
    const next = { ...get(), dailyDigestEnabled };
    await persist(next);
    set({ dailyDigestEnabled });
  },
  async hydrate() {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    set({ ...(raw ? JSON.parse(raw) : defaults), hydrated: true });
  }
}));
