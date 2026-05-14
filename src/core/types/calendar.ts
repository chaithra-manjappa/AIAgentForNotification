export type CalendarProvider = 'google' | 'microsoft';

export type MeetingPlatform = 'zoom' | 'google-meet' | 'microsoft-teams' | 'unknown';

export type CalendarEvent = {
  id: string;
  provider: CalendarProvider;
  calendarId?: string;
  title: string;
  description?: string;
  location?: string;
  start: string;
  end: string;
  attendees?: string[];
  joinUrl?: string;
  platform?: MeetingPlatform;
  isRecurring?: boolean;
  updatedAt?: string;
};

export type SmartReminder = {
  eventId: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  reminderMinutesBefore: number;
  reason: string;
  summary: string;
  joinUrl?: string;
};

export type MeetingNotificationRecord = {
  eventId: string;
  notificationId: string;
  scheduledFor: string;
  eventStart: string;
  joinUrl?: string;
};
