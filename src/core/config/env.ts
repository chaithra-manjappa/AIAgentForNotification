import Constants from 'expo-constants';

type AppExtra = {
  googleClientId?: string;
  microsoftClientId?: string;
  apiBaseUrl?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as AppExtra;

export const env = {
  googleClientId: extra.googleClientId ?? '',
  microsoftClientId: extra.microsoftClientId ?? '',
  apiBaseUrl: extra.apiBaseUrl ?? ''
};

export const assertConfigured = (key: keyof typeof env) => {
  if (!env[key]) {
    throw new Error(`Missing required Expo env value: ${key}`);
  }
};
