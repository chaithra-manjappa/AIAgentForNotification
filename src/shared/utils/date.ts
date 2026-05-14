export const minutesBefore = (isoDate: string, minutes: number) => {
  const date = new Date(isoDate);
  date.setMinutes(date.getMinutes() - minutes);
  return date;
};

export const isToday = (isoDate: string) => {
  const date = new Date(isoDate);
  const now = new Date();
  return date.toDateString() === now.toDateString();
};

export const formatTime = (isoDate: string) =>
  new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(isoDate));

export const formatDateTime = (isoDate: string) =>
  new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(isoDate));
