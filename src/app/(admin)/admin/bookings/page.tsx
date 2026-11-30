import { Card } from '@/components/ui/card';
import { Table, Td, Th } from '@/components/ui/table';
import { getAdminBookings } from '@/features/admin/api/admin-api';
import { FilterTabs } from '@/features/admin/components/filter-tabs';
import { BOOKING_FILTERS } from '@/features/portal/api/portal-types';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { PageHeader } from '@/features/portal/components/page-header';
import { StatusBadge } from '@/features/portal/components/status-badge';
import { formatDate, formatInt, formatSarDecimal } from '@/features/portal/lib/format';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function AdminBookingsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ status?: string }>;
}) {
  const { status: raw } = await searchParams;
  const status = BOOKING_FILTERS.find((value) => value === raw) ?? null;
  const [{ t, locale }, bookings] = await Promise.all([
    getDictionary(),
    getAdminBookings(status, null),
  ]);
  const b = t.admin.bookings;

  return (
    <>
      <PageHeader title={b.title} subtitle={b.subtitle} />
      <FilterTabs
        active={status ?? 'ALL'}
        items={[
          { value: 'ALL', label: b.all, href: '/admin/bookings' },
          ...BOOKING_FILTERS.map((value) => ({
            value,
            label: t.portal.status[value],
            href: `/admin/bookings?status=${value}`,
          })),
        ]}
      />
      <Card className="overflow-hidden">
        <Table
          minWidth={1050}
          head={
            <>
              <Th>{t.portal.bookings.code}</Th>
              <Th>{b.gym}</Th>
              <Th>{t.portal.bookings.plan}</Th>
              <Th>{b.member}</Th>
              <Th end>{b.amount}</Th>
              <Th end>{b.discount}</Th>
              <Th end>{b.commission}</Th>
              <Th>{t.portal.bookings.status}</Th>
              <Th>{b.date}</Th>
            </>
          }
        >
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <Td className="num font-semibold tracking-wider" dir="ltr">
                {booking.code}
              </Td>
              <Td>
                {booking.gymNameEn}
                <span className="block text-xs text-ink-3">{booking.branchDistrict}</span>
              </Td>
              <Td>{monthsLabel(t, booking.planMonths)}</Td>
              <Td className="text-ink-2" dir="ltr">
                {booking.memberEmail ?? '—'}
              </Td>
              <Td end>{formatInt(booking.totalAmount)}</Td>
              <Td end className="text-ink-3">
                <span dir="ltr">
                  {booking.discount > 0 ? `−${formatInt(booking.discount)}` : '—'}
                </span>
              </Td>
              <Td end>
                {booking.commission === null ? '—' : formatSarDecimal(booking.commission)}
              </Td>
              <Td>
                <StatusBadge status={booking.status} t={t} />
              </Td>
              <Td className="text-ink-2">{formatDate(booking.createdAt, locale, true)}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
