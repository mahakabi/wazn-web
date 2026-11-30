const RIYADH_OFFSET_MS = 3 * 60 * 60 * 1000;

/** `YYYY-MM-DD` of the Riyadh day containing [iso]. */
export function riyadhDay(iso: string): string {
  return new Date(Date.parse(iso) + RIYADH_OFFSET_MS).toISOString().slice(0, 10);
}

/** Offer/coupon windows end at the next Riyadh midnight; forms show the last day included. */
export function lastDay(endsAtIso: string): string {
  return riyadhDay(new Date(Date.parse(endsAtIso) - 1).toISOString());
}
