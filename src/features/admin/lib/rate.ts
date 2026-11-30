/** "0.085" → "8.5" (what admins type and read). */
export function rateToPercent(rate: string): string {
  const value = Math.round(Number(rate) * 1000) / 10;
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}
