import { CalendarEvent, MeetingPlatform } from '@/core/types/calendar';

const meetingUrlRegexes: Array<[MeetingPlatform, RegExp]> = [
  ['zoom', /https:\/\/[\w.-]*zoom\.us\/j\/[\w?=&%.-]+/i],
  ['google-meet', /https:\/\/meet\.google\.com\/[\w-]+/i],
  ['microsoft-teams', /https:\/\/(teams\.microsoft\.com|.*\.teams\.microsoft\.com)\/[\w?=&%/.:+-]+/i]
];

export const extractMeetingLink = (...texts: Array<string | undefined>) => {
  const haystack = texts.filter(Boolean).join('\n');
  for (const [platform, regex] of meetingUrlRegexes) {
    const match = haystack.match(regex);
    if (match?.[0]) return { joinUrl: match[0], platform };
  }
  const generic = haystack.match(/https?:\/\/\S+/i)?.[0];
  return generic ? { joinUrl: generic, platform: 'unknown' as MeetingPlatform } : {};
};

export const normalizeGoogleEvent = (event: GoogleCalendarEvent): CalendarEvent => {
  const link = extractMeetingLink(event.hangoutLink, event.location, event.description);
  return {
    id: `google:${event.id}`,
    provider: 'google',
    calendarId: event.organizer?.email,
    title: event.summary || 'Untitled Google event',
    description: event.description,
    location: event.location,
    start: event.start.dateTime ?? `${event.start.date}T00:00:00.000Z`,
    end: event.end.dateTime ?? `${event.end.date}T23:59:59.000Z`,
    attendees: event.attendees?.map((attendee) => attendee.email).filter(Boolean),
    joinUrl: link.joinUrl,
    platform: link.platform,
    isRecurring: Boolean(event.recurringEventId),
    updatedAt: event.updated
  };
};

export const normalizeMicrosoftEvent = (event: MicrosoftCalendarEvent): CalendarEvent => {
  const link = extractMeetingLink(event.onlineMeeting?.joinUrl, event.location?.displayName, event.bodyPreview);
  const start = `${event.start.dateTime}${event.start.dateTime.endsWith('Z') ? '' : 'Z'}`;
  const end = `${event.end.dateTime}${event.end.dateTime.endsWith('Z') ? '' : 'Z'}`;
  return {
    id: `microsoft:${event.id}`,
    provider: 'microsoft',
    title: event.subject || 'Untitled Outlook event',
    description: event.bodyPreview,
    location: event.location?.displayName,
    start,
    end,
    attendees: event.attendees?.map((attendee) => attendee.emailAddress.address).filter(Boolean),
    joinUrl: link.joinUrl,
    platform: link.platform,
    isRecurring: event.type === 'occurrence',
    updatedAt: event.lastModifiedDateTime
  };
};

export type GoogleCalendarEvent = {
  id: string;
  summary?: string;
  description?: string;
  location?: string;
  hangoutLink?: string;
  recurringEventId?: string;
  updated?: string;
  organizer?: { email?: string };
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  attendees?: Array<{ email: string }>;
};

export type MicrosoftCalendarEvent = {
  id: string;
  subject?: string;
  bodyPreview?: string;
  lastModifiedDateTime?: string;
  type?: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  location?: { displayName?: string };
  onlineMeeting?: { joinUrl?: string };
  attendees?: Array<{ emailAddress: { address: string } }>;
};
