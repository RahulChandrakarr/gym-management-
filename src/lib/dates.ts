// Calendar dates are stored as UTC midnight (Postgres DATE).
export const GYM_TIME_ZONE = "Asia/Kolkata";

/** Today's date in the gym's time zone, as YYYY-MM-DD. */
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: GYM_TIME_ZONE }).format(new Date());
}

export function isISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = fromISODate(value);
  return !Number.isNaN(d.getTime()) && toISODate(d) === value;
}

export function fromISODate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatDate(value: Date | string): string {
  const d = typeof value === "string" ? fromISODate(value) : value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

/** Whole days from today to the given date; negative when it is in the past. */
export function daysFromToday(value: string): number {
  return Math.round((fromISODate(value).getTime() - fromISODate(todayISO()).getTime()) / 86_400_000);
}

export function ageFrom(dateOfBirth: string): number {
  const [y, m, d] = dateOfBirth.split("-").map(Number);
  const [ty, tm, td] = todayISO().split("-").map(Number);
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
}

export function addDays(value: string, days: number): string {
  return toISODate(new Date(fromISODate(value).getTime() + days * 86_400_000));
}

/** Last day of a plan that starts on `start` and runs for `durationDays` days. */
export function planEndDate(start: string, durationDays: number): string {
  return addDays(start, durationDays - 1);
}

const GYM_UTC_OFFSET_MS = 330 * 60_000; // India has no daylight saving.

/** The instants a gym-local calendar day covers: [start, end). */
export function gymDayRange(value: string): { start: Date; end: Date } {
  const start = new Date(fromISODate(value).getTime() - GYM_UTC_OFFSET_MS);
  return { start, end: new Date(start.getTime() + 86_400_000) };
}

/** The gym-local calendar day an instant falls on. */
export function gymDayOf(instant: Date): string {
  return toISODate(new Date(instant.getTime() + GYM_UTC_OFFSET_MS));
}
