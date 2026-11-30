import { Chip, type ChipTone } from '@/components/ui/chip';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { type BookingStatus } from '../api/member-types';

const TONE: Record<BookingStatus, ChipTone> = {
  PENDING_PAYMENT: 'warning',
  ISSUED: 'mint',
  CONFIRMED: 'dark',
  EXPIRED: 'muted',
  CANCELLED: 'muted',
};

export function BookingStatusChip({
  status,
  t,
}: {
  readonly status: BookingStatus;
  readonly t: Dictionary;
}) {
  return <Chip tone={TONE[status]}>{t.member.booking.status[status]}</Chip>;
}
