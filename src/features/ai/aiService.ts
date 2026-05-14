import { env } from '@/core/config/env';
import { CalendarEvent, SmartReminder } from '@/core/types/calendar';

export type MeetingDigest = {
  summary: string;
  criticalCount: number;
  nextImportantMeeting?: string;
};

const heuristicReminder = (event: CalendarEvent, fallbackMinutes: number): SmartReminder => {
  const title = event.title.toLowerCase();
  const attendeeCount = event.attendees?.length ?? 0;
  const criticalWords = ['interview', 'customer', 'board', 'incident', 'launch', 'executive', 'deadline'];
  const high = criticalWords.some((word) => title.includes(word)) || attendeeCount >= 8;
  return {
    eventId: event.id,
    priority: high ? 'high' : 'normal',
    reminderMinutesBefore: high ? Math.max(fallbackMinutes, 10) : fallbackMinutes,
    reason: high ? 'Matched important meeting signals.' : 'Standard meeting reminder.',
    summary: `${event.title} starts at ${new Date(event.start).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`,
    joinUrl: event.joinUrl
  };
};

export const analyzeMeetings = async (events: CalendarEvent[], fallbackMinutes: number): Promise<SmartReminder[]> => {
  if (!env.apiBaseUrl) return events.map((event) => heuristicReminder(event, fallbackMinutes));

  const response = await fetch(`${env.apiBaseUrl}/ai/meeting-analysis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ events, fallbackMinutes })
  });

  if (!response.ok) return events.map((event) => heuristicReminder(event, fallbackMinutes));
  const data = (await response.json()) as { reminders: SmartReminder[] };
  return data.reminders;
};

export const buildDigest = (events: CalendarEvent[], reminders: SmartReminder[]): MeetingDigest => {
  const criticalCount = reminders.filter((reminder) => ['critical', 'high'].includes(reminder.priority)).length;
  const nextImportant = reminders.find((reminder) => ['critical', 'high'].includes(reminder.priority));
  const nextEvent = nextImportant ? events.find((event) => event.id === nextImportant.eventId) : events[0];
  return {
    summary: events.length
      ? `You have ${events.length} upcoming meeting${events.length === 1 ? '' : 's'} synced. ${criticalCount} look important.`
      : 'No upcoming meetings were found in your connected calendars.',
    criticalCount,
    nextImportantMeeting: nextEvent?.title
  };
};
