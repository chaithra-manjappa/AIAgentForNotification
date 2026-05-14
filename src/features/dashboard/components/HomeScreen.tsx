import { useEffect, useMemo } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text } from 'react-native';
import { Link, router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Screen } from '@/shared/components/Screen';
import { Card } from '@/shared/components/Card';
import { Button } from '@/shared/components/Button';
import { isToday } from '@/shared/utils/date';
import { useAuthStore } from '@/features/auth/authStore';
import { useCalendarEvents } from '@/features/calendar/useCalendarEvents';
import { analyzeMeetings, buildDigest } from '@/features/ai/aiService';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { scheduleMeetingNotifications } from '@/features/notifications/notificationService';
import { MeetingCard } from './MeetingCard';

export const HomeScreen = () => {
  const sessions = useAuthStore((state) => state.sessions);
  const settings = useSettingsStore();
  const calendarQuery = useCalendarEvents();
  const events = calendarQuery.data ?? [];
  const today = useMemo(() => events.filter((event) => isToday(event.start)), [events]);
  const reminderQuery = useQuery({
    queryKey: ['ai-reminders', events.map((event) => event.id).join(','), settings.reminderMinutesBefore, settings.aiEnabled],
    enabled: events.length > 0,
    queryFn: () => analyzeMeetings(events, settings.reminderMinutesBefore)
  });
  const reminders = reminderQuery.data ?? [];
  const digest = buildDigest(events, reminders);

  useEffect(() => {
    if (Object.keys(sessions).length === 0) router.replace('/login');
  }, [sessions]);

  const schedule = async () => {
    try {
      const records = await scheduleMeetingNotifications(events, reminders);
      Alert.alert('Notifications scheduled', `${records.length} new reminder${records.length === 1 ? '' : 's'} scheduled.`);
    } catch (error) {
      Alert.alert('Could not schedule reminders', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  if (calendarQuery.isLoading) {
    return <Screen><ActivityIndicator size="large" /><Text style={styles.center}>Syncing calendars...</Text></Screen>;
  }

  return (
    <Screen>
      <Text style={styles.title}>Today</Text>
      <Card>
        <Text style={styles.digest}>{digest.summary}</Text>
        {digest.nextImportantMeeting ? <Text style={styles.meta}>Next important: {digest.nextImportantMeeting}</Text> : null}
      </Card>
      <Button label="Schedule smart reminders" onPress={schedule} loading={reminderQuery.isFetching} />
      <Link href="/settings" style={styles.link}>Open settings</Link>
      {calendarQuery.isError ? <Text style={styles.error}>Calendar sync failed. Pull to retry.</Text> : null}
      {today.length === 0 ? (
        <Card><Text style={styles.meta}>No meetings today. Connect another calendar or check back later.</Text></Card>
      ) : (
        today.map((event) => <MeetingCard key={event.id} event={event} reminder={reminders.find((reminder) => reminder.eventId === event.id)} />)
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: { fontSize: 32, fontWeight: '800', color: '#0f172a' },
  digest: { fontSize: 17, color: '#0f172a', fontWeight: '700' },
  meta: { color: '#475569', lineHeight: 22 },
  error: { color: '#dc2626', fontWeight: '700' },
  link: { color: '#2563eb', fontWeight: '800', textAlign: 'center' },
  center: { textAlign: 'center', color: '#475569' }
});
