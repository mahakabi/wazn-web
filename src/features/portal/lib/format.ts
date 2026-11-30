import { type Locale } from '@/lib/i18n/locale';

/** Numbers always use Latin digits (product rule), grouped the English way. */
const INTEGER = new Intl.NumberFormat('en-US');
const COMPACT = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const PERCENT = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });

export const formatInt = (value: number): string => INTEGER.format(value);

export const formatCompact = (value: number): string => COMPACT.format(value);

export const formatPercent = (ratio: number): string => PERCENT.format(ratio);

/** "5391.00" → "5,391" (whole SAR) or "5,391.50". */
export function formatSarDecimal(amount: string): string {
  const [whole = '0', fraction = '00'] = amount.split('.');
  const grouped = INTEGER.format(Number(whole));
  return fraction === '00' ? grouped : `${grouped}.${fraction}`;
}

/** Dates shown in Saudi time (Asia/Riyadh), month names in the UI language, digits Latin. */
export function formatDate(iso: string, locale: Locale, withTime = false): string {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: withTime ? undefined : 'numeric',
    hour: withTime ? '2-digit' : undefined,
    minute: withTime ? '2-digit' : undefined,
    timeZone: 'Asia/Riyadh',
  }).format(new Date(iso));
}

/** "2026-11-19" → "19 Nov" for chart axes. */
export function formatDay(day: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${day}T00:00:00Z`));
}
