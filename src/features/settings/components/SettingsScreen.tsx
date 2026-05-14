import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Screen } from '@/shared/components/Screen';
import { useAuthStore } from '@/features/auth/authStore';
import { useSettingsStore } from '../settingsStore';

const reminderOptions = [5, 10, 15, 30];

export const SettingsScreen = () => {
  const settings = useSettingsStore();
  const sessions = useAuthStore((state) => state.sessions);
  const removeSession = useAuthStore((state) => state.removeSession);

  const disconnect = async (provider: 'google' | 'microsoft') => {
    await removeSession(provider);
    Alert.alert('Disconnected', `${provider} calendar was disconnected.`);
  };

  return (
    <Screen>
      <Text style={styles.title}>Settings</Text>
      <Card>
        <Text style={styles.section}>Reminder timing</Text>
        <View style={styles.options}>
          {reminderOptions.map((minutes) => (
            <Pressable
              key={minutes}
              onPress={() => settings.setReminderMinutesBefore(minutes)}
              style={[styles.option, settings.reminderMinutesBefore === minutes && styles.optionSelected]}
            >
              <Text style={[styles.optionText, settings.reminderMinutesBefore === minutes && styles.optionTextSelected]}>{minutes} min</Text>
            </Pressable>
          ))}
        </View>
      </Card>
      <Card>
        <SettingRow label="Notifications" value={settings.notificationsEnabled} onChange={settings.setNotificationsEnabled} />
        <SettingRow label="AI assistant" value={settings.aiEnabled} onChange={settings.setAiEnabled} />
        <SettingRow label="Daily digest" value={settings.dailyDigestEnabled} onChange={settings.setDailyDigestEnabled} />
      </Card>
      <Card>
        <Text style={styles.section}>Connected accounts</Text>
        <Text style={styles.meta}>Google: {sessions.google ? 'Connected' : 'Not connected'}</Text>
        <Text style={styles.meta}>Outlook: {sessions.microsoft ? 'Connected' : 'Not connected'}</Text>
        {sessions.google ? <Button label="Disconnect Google" variant="danger" onPress={() => disconnect('google')} /> : null}
        {sessions.microsoft ? <Button label="Disconnect Outlook" variant="danger" onPress={() => disconnect('microsoft')} /> : null}
      </Card>
      <Button label="Back to dashboard" variant="secondary" onPress={() => router.back()} />
    </Screen>
  );
};

type SettingRowProps = { label: string; value: boolean; onChange: (value: boolean) => void };

const SettingRow = ({ label, value, onChange }: SettingRowProps) => (
  <View style={styles.row}>
    <Text style={styles.meta}>{label}</Text>
    <Switch value={value} onValueChange={onChange} />
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 32, fontWeight: '800', color: '#0f172a' },
  section: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  meta: { color: '#475569', fontSize: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, backgroundColor: '#e2e8f0' },
  optionSelected: { backgroundColor: '#2563eb' },
  optionText: { color: '#0f172a', fontWeight: '700' },
  optionTextSelected: { color: '#fff' }
});
