const RIYADH_OFFSET_MS = 3 * 60 * 60 * 1000;

/** A `datetime-local` value (Riyadh wall-clock) for [date]. */
export function riyadhInputValue(date: Date): string {
  return new Date(date.getTime() + RIYADH_OFFSET_MS).toISOString().slice(0, 16);
}

/** `datetime-local` value [days] from now, rounded to the hour. */
export function riyadhInputIn(days: number, now = new Date()): string {
  const date = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  date.setUTCMinutes(0, 0, 0);
  return riyadhInputValue(date);
}
