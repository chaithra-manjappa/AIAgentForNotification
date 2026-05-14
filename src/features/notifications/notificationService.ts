import * as Linking from 'expo-linking';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { MeetingNotificationRecord, CalendarEvent, SmartReminder } from '@/core/types/calendar';
import { minutesBefore } from '@/shared/utils/date';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
});

const channelId = 'meeting-reminders';

export const configureNotifications = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(channelId, {
      name: 'Meeting reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#2563eb',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC
    });
  }
};

export const requestNotificationPermissions = async () => {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: true }
  });
  return requested.granted;
};

export const registerNotificationResponseHandler = () =>
  Notifications.addNotificationResponseReceivedListener((response) => {
    const url = response.notification.request.content.data?.joinUrl;
    if (typeof url === 'string') Linking.openURL(url);
  });

export const scheduleMeetingNotifications = async (
  events: CalendarEvent[],
  reminders: SmartReminder[]
): Promise<MeetingNotificationRecord[]> => {
  await configureNotifications();
  const granted = await requestNotificationPermissions();
  if (!granted) return [];

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const existingEventIds = new Set(
    scheduled.map((item) => item.content.data?.eventId).filter((eventId): eventId is string => typeof eventId === 'string')
  );

  const records: MeetingNotificationRecord[] = [];
  for (const reminder of reminders) {
    if (existingEventIds.has(reminder.eventId)) continue;
    const event = events.find((candidate) => candidate.id === reminder.eventId);
    if (!event) continue;

    const triggerDate = minutesBefore(event.start, reminder.reminderMinutesBefore);
    if (triggerDate.getTime() <= Date.now()) continue;

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `${event.title} starts soon`,
        body: `${reminder.summary}${event.joinUrl ? ' Tap to join.' : ''}`,
        data: { eventId: event.id, joinUrl: event.joinUrl },
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate, channelId }
    });
    records.push({
      eventId: event.id,
      notificationId,
      scheduledFor: triggerDate.toISOString(),
      eventStart: event.start,
      joinUrl: event.joinUrl
    });
  }
  return records;
};
