import { CalendarEvent } from '@/core/types/calendar';
import { OAuthSession } from '@/features/auth/types';
import { normalizeGoogleEvent, normalizeMicrosoftEvent, GoogleCalendarEvent, MicrosoftCalendarEvent } from './calendarParsers';

const range = () => {
  const start = new Date();
  const end = new Date();
  end.setDate(end.getDate() + 14);
  return { start: start.toISOString(), end: end.toISOString() };
};

const fetchJson = async <T>(url: string, accessToken: string): Promise<T> => {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' }
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Calendar API failed: ${response.status} ${body}`);
  }
  return (await response.json()) as T;
};

export const fetchGoogleEvents = async (session: OAuthSession): Promise<CalendarEvent[]> => {
  const { start, end } = range();
  const url = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
  url.searchParams.set('timeMin', start);
  url.searchParams.set('timeMax', end);
  url.searchParams.set('singleEvents', 'true');
  url.searchParams.set('orderBy', 'startTime');
  const data = await fetchJson<{ items?: GoogleCalendarEvent[] }>(url.toString(), session.accessToken);
  return (data.items ?? []).map(normalizeGoogleEvent);
};

export const fetchMicrosoftEvents = async (session: OAuthSession): Promise<CalendarEvent[]> => {
  const { start, end } = range();
  const url = new URL('https://graph.microsoft.com/v1.0/me/calendarView');
  url.searchParams.set('startDateTime', start);
  url.searchParams.set('endDateTime', end);
  url.searchParams.set('$orderby', 'start/dateTime');
  url.searchParams.set('$top', '100');
  const data = await fetchJson<{ value?: MicrosoftCalendarEvent[] }>(url.toString(), session.accessToken);
  return (data.value ?? []).map(normalizeMicrosoftEvent);
};

export const fetchCalendarEvents = async (sessions: OAuthSession[]) => {
  const results = await Promise.allSettled(
    sessions.map((session) => (session.provider === 'google' ? fetchGoogleEvents(session) : fetchMicrosoftEvents(session)))
  );
  return results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
};
