import { StackedTable } from '@/components/ui/stacked-table';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { type Locale } from '@/lib/i18n/locale';
import { type PortalBooking } from '../api/portal-types';
import { formatDate, formatInt } from '../lib/format';
import { StatusBadge } from './status-badge';

export function monthsLabel(t: Dictionary, months: number): string {
  return (t.portal.months as Record<string, string>)[String(months)] ?? `${months}`;
}

export function BookingsTable({
  bookings,
  t,
  locale,
  showBranch,
}: {
  readonly bookings: readonly PortalBooking[];
  readonly t: Dictionary;
  readonly locale: Locale;
  readonly showBranch: boolean;
}) {
  const b = t.portal.bookings;
  return (
    <StackedTable>
      <table className="w-full min-w-[720px] text-sm [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap">
        <thead>
          <tr className="border-b border-line text-ink-2">
            <th className="px-4 py-3 text-start font-medium">{b.code}</th>
            <th className="px-4 py-3 text-start font-medium">{b.member}</th>
            <th className="px-4 py-3 text-start font-medium">{b.plan}</th>
            {showBranch ? <th className="px-4 py-3 text-start font-medium">{b.branch}</th> : null}
            <th className="px-4 py-3 text-end font-medium">{b.amount}</th>
            <th className="px-4 py-3 text-start font-medium">{b.status}</th>
            <th className="px-4 py-3 text-start font-medium">{b.date}</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id} className="border-b border-line last:border-0 hover:bg-raised/60">
              <td className="num px-4 py-3 font-semibold tracking-wider" dir="ltr">
                {booking.code}
              </td>
              <td className="px-4 py-3">
                <span className="font-medium">{booking.memberFirstName ?? '—'}</span>
                {booking.memberMaskedPhone ? (
                  <span className="num block text-xs text-ink-3" dir="ltr">
                    {booking.memberMaskedPhone}
                  </span>
                ) : null}
              </td>
              <td className="px-4 py-3">{monthsLabel(t, booking.planMonths)}</td>
              {showBranch ? <td className="px-4 py-3">{booking.branchDistrict}</td> : null}
              <td className="num px-4 py-3 text-end">
                {formatInt(booking.totalAmount)} <span className="text-ink-3">{t.common.sar}</span>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={booking.status} t={t} />
              </td>
              <td className="px-4 py-3 text-ink-2">{formatDate(booking.createdAt, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </StackedTable>
  );
}
