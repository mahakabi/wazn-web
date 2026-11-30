import { type Locale } from '@/lib/i18n/locale';

const NUMBER = new Intl.NumberFormat('en-US');

export function sar(value: number): string {
  return NUMBER.format(value);
}

export function km(meters: number): string {
  return (meters / 1000).toFixed(meters < 10_000 ? 1 : 0);
}

export function gymName(gym: { nameEn: string; nameAr: string }, locale: Locale): string {
  return locale === 'ar' ? gym.nameAr : gym.nameEn;
}

export function shortDate(iso: string, locale: Locale, withTime = false): string {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
    timeZone: 'Asia/Riyadh',
  }).format(new Date(iso));
}
