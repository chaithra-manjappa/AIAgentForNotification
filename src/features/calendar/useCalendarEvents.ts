import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth/authStore';
import { fetchCalendarEvents } from './calendarService';

export const useCalendarEvents = () => {
  const sessions = useAuthStore((state) => Object.values(state.sessions));
  return useQuery({
    queryKey: ['calendar-events', sessions.map((session) => session?.provider).join(',')],
    enabled: sessions.length > 0,
    queryFn: () => fetchCalendarEvents(sessions.filter(Boolean)),
    refetchInterval: 15 * 60 * 1000,
    staleTime: 5 * 60 * 1000
  });
};
