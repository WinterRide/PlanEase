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

