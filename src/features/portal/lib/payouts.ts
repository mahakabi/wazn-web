import { type ChipTone } from '@/components/ui/chip';
import { type Locale } from '@/lib/i18n/locale';
import { type InvoiceStatus } from '../api/portal-types';

export const INVOICE_TONE: Record<InvoiceStatus, ChipTone> = {
  DUE: 'warning',
  PAID: 'mint',
  OVERDUE: 'danger',
};

/** "2026-11" → "November 2026" in the UI language. */
export function periodLabel(period: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${period}-01T00:00:00Z`));
}
