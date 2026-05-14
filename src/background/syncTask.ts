import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { useAuthStore } from '@/features/auth/authStore';
import { fetchCalendarEvents } from '@/features/calendar/calendarService';
import { analyzeMeetings } from '@/features/ai/aiService';
import { scheduleMeetingNotifications } from '@/features/notifications/notificationService';
import { useSettingsStore } from '@/features/settings/settingsStore';

export const CALENDAR_SYNC_TASK = 'calendar-sync-task';

TaskManager.defineTask(CALENDAR_SYNC_TASK, async () => {
  try {
    await useAuthStore.getState().hydrate();
    await useSettingsStore.getState().hydrate();
    const settings = useSettingsStore.getState();
    if (!settings.notificationsEnabled) return BackgroundFetch.BackgroundFetchResult.NoData;
    const sessions = Object.values(useAuthStore.getState().sessions).filter(Boolean);
    const events = await fetchCalendarEvents(sessions);
    const reminders = settings.aiEnabled
      ? await analyzeMeetings(events, settings.reminderMinutesBefore)
      : events.map((event) => ({
          eventId: event.id,
          priority: 'normal' as const,
          reminderMinutesBefore: settings.reminderMinutesBefore,
          reason: 'Default reminder timing.',
          summary: `${event.title} starts soon.`,
          joinUrl: event.joinUrl
        }));
    await scheduleMeetingNotifications(events, reminders);
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch {
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export const registerCalendarSyncTask = async () => {
  const status = await BackgroundFetch.getStatusAsync();
  if (status !== BackgroundFetch.BackgroundFetchStatus.Available) return false;
  const registered = await TaskManager.isTaskRegisteredAsync(CALENDAR_SYNC_TASK);
  if (!registered) {
    await BackgroundFetch.registerTaskAsync(CALENDAR_SYNC_TASK, {
      minimumInterval: 15 * 60,
      stopOnTerminate: false,
      startOnBoot: true
    });
  }
  return true;
};
