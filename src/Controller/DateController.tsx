export function formatDate(date: Date) {
    const currentDateTime = new Date(date);  // Local time
    return currentDateTime.toLocaleDateString("en-ID", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: 'UTC'
    });
  }

export function toLocalDate(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000);
}

export function roundToNextHour(date: Date) {
  const d = new Date(date);

  d.setMinutes(0);
  d.setSeconds(0);
  d.setMilliseconds(0);

  // Add 1 hour
  d.setHours(d.getHours() + 1);

  return d;
}

export function isSameDay(date1: Date, date2: Date) {
    return date1.toDateString() === date2.toDateString();
  };

export function isDateEarlier(date1: Date, date2: Date) {
  return date1.getTime() <= date2.getTime();
};