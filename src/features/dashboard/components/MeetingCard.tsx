import { Text, StyleSheet, View } from 'react-native';
import { Card } from '@/shared/components/Card';
import { CalendarEvent, SmartReminder } from '@/core/types/calendar';
import { formatDateTime } from '@/shared/utils/date';

type Props = { event: CalendarEvent; reminder?: SmartReminder };

export const MeetingCard = ({ event, reminder }: Props) => (
  <Card>
    <View style={styles.header}>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.provider}>{event.provider}</Text>
    </View>
    <Text style={styles.meta}>{formatDateTime(event.start)}</Text>
    <Text style={styles.meta}>{event.platform ? `Platform: ${event.platform}` : 'No meeting link detected'}</Text>
    {reminder ? <Text style={styles.reason}>AI: {reminder.reason}</Text> : null}
  </Card>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  title: { flex: 1, fontSize: 17, fontWeight: '700', color: '#0f172a' },
  provider: { textTransform: 'capitalize', color: '#2563eb', fontWeight: '700' },
  meta: { color: '#475569' },
  reason: { color: '#166534', fontWeight: '600' }
});
