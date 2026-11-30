import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { type BookingStatus } from '../api/portal-types';

/** Dot + text, so status never relies on color alone. */
const STYLE: Record<BookingStatus, { dot: string; chip: string }> = {
  PENDING_PAYMENT: { dot: 'bg-warning', chip: 'bg-warning-soft text-warning' },
  ISSUED: { dot: 'bg-mint-600', chip: 'bg-mint-soft text-brand-text' },
  CONFIRMED: { dot: 'bg-obsidian', chip: 'bg-raised text-ink' },
  EXPIRED: { dot: 'bg-ink-3', chip: 'bg-raised text-ink-3' },
  CANCELLED: { dot: 'bg-danger', chip: 'bg-danger-soft text-danger' },
};

export function StatusBadge({
  status,
  t,
}: {
  readonly status: BookingStatus;
  readonly t: Dictionary;
}) {
  const style = STYLE[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${style.chip}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {t.portal.status[status]}
    </span>
  );
}
