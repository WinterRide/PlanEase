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

  const minutes = d.getMinutes();

  // Reset smaller units first
  d.setSeconds(0);
  d.setMilliseconds(0);

  if (minutes >= 20) {
    d.setMinutes(0);
    d.setHours(d.getHours() + 1);
  } else {
    d.setMinutes(0);
  }

  return d;
}

export function isSameDay(date1: Date, date2: Date) {
    return date1.toDateString() === date2.toDateString();
  };

export function isDateEarlier(date1: Date, date2: Date) {
  return date1.getTime() <= date2.getTime();
};