import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Screen } from '@/shared/components/Screen';
import { useAuthStore } from '../authStore';
import { signInWithProvider } from '../oauthService';
import { CalendarProvider } from '@/core/types/calendar';

export const LoginScreen = () => {
  const [loading, setLoading] = useState<CalendarProvider | null>(null);
  const setSession = useAuthStore((state) => state.setSession);

  const signIn = async (provider: CalendarProvider) => {
    try {
      setLoading(provider);
      const session = await signInWithProvider(provider);
      await setSession(session);
      router.replace('/');
    } catch (error) {
      Alert.alert('Sign-in failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <Screen contentStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.title}>AI Meeting Assistant</Text>
        <Text style={styles.subtitle}>Connect your calendars to schedule smart local reminders before every meeting.</Text>
      </View>
      <Card>
        <Button label="Continue with Google" onPress={() => signIn('google')} loading={loading === 'google'} />
        <Button label="Continue with Outlook" variant="secondary" onPress={() => signIn('microsoft')} loading={loading === 'microsoft'} />
        <Text style={styles.security}>OAuth tokens are stored with Expo SecureStore. OpenAI calls should be proxied through your backend.</Text>
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center' },
  hero: { gap: 12 },
  title: { fontSize: 36, fontWeight: '800', color: '#0f172a' },
  subtitle: { fontSize: 16, color: '#475569', lineHeight: 24 },
  security: { color: '#64748b', fontSize: 13, lineHeight: 19 }
});
