const DAY_MS = 24 * 60 * 60 * 1000;

function parseDay(day: string) {
  const [year, month, date] = day.split('-').map(Number);
  // UTC has no clock changes, so every day is exactly 24 hours.
  return new Date(Date.UTC(year!, month! - 1, date));
}

/** Whole days from start to end. The 1st to the 4th is 3 days. */
export function daysBetween(start: string, end: string) {
  return Math.floor((parseDay(end).getTime() - parseDay(start).getTime()) / DAY_MS);
}
