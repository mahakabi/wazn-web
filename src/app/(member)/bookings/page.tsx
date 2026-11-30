import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, Td, Th } from '@/components/ui/table';
import { getMyBookings } from '@/features/member/api/member-api';
import { BookingStatusChip } from '@/features/member/components/booking-status';
import { gymName, sar, shortDate } from '@/features/member/lib/format';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function BookingsPage() {
  const [{ t, locale }, bookings] = await Promise.all([getDictionary(), getMyBookings()]);
  const m = t.member.bookings;
  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">{m.title}</h1>
        {bookings.length > 0 ? (
          <Link href="/gyms" className={buttonClass('secondary', 'md')}>
            {m.find}
          </Link>
        ) : null}
      </div>
      {bookings.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-surface px-8 py-16 text-center">
          <p className="text-ink-2">{m.empty}</p>
          <Link href="/gyms" className={buttonClass('primary', 'md', 'mt-4')}>
            {m.find}
          </Link>
        </div>
      ) : (
        <Card className="mt-8 overflow-hidden">
          <Table
            minWidth={760}
            head={
              <>
                <Th>{m.gym}</Th>
                <Th>{m.plan}</Th>
                <Th end>{m.amount}</Th>
                <Th>{m.booked}</Th>
                <Th>{m.status}</Th>
                <Th />
              </>
            }
          >
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <Td>
                  <Link href={`/bookings/${booking.id}`} className="font-medium hover:underline">
                    {gymName(
                      { nameEn: booking.place.gymNameEn, nameAr: booking.place.gymNameAr },
                      locale,
                    )}
                  </Link>
                  <span className="block text-xs text-ink-3">{booking.place.district}</span>
                </Td>
                <Td>{monthsLabel(t, booking.planMonths)}</Td>
                <Td className="num text-end">
                  {sar(booking.totalAmount)} {t.common.sar}
                </Td>
                <Td className="num text-ink-2">{shortDate(booking.createdAt, locale)}</Td>
                <Td>
                  <BookingStatusChip status={booking.status} t={t} />
                </Td>
                <Td className="text-end">
                  <Link
                    href={`/bookings/${booking.id}`}
                    className="text-sm font-medium text-brand-text hover:underline"
                  >
                    {m.open} →
                  </Link>
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </main>
  );
}
