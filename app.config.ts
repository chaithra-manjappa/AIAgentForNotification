import { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'AI Meeting Assistant',
  slug: 'ai-meeting-assistant',
  scheme: 'aimeetings',
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.example.aimeetingassistant',
    infoPlist: {
      NSCalendarsUsageDescription: 'The app reads your meeting schedule to create smart reminders.',
      NSUserNotificationsUsageDescription: 'The app sends local reminders before meetings start.'
    }
  },
  android: {
    package: 'com.example.aimeetingassistant',
    permissions: ['POST_NOTIFICATIONS', 'SCHEDULE_EXACT_ALARM']
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    [
      'expo-notifications',
      {
        color: '#2563eb',
        defaultChannel: 'meeting-reminders'
      }
    ]
  ],
  experiments: {
    typedRoutes: true
  },
  extra: {
    googleClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
    microsoftClientId: process.env.EXPO_PUBLIC_MICROSOFT_CLIENT_ID,
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
    eas: {
      projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID
    }
  }
});
