import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionButton } from '@/components/ui/action-button';
import { buttonClass } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cancelBooking } from '@/features/member/api/member-actions';
import { getMyBooking } from '@/features/member/api/member-api';
import { BookingStatusChip } from '@/features/member/components/booking-status';
import { CodeActions } from '@/features/member/components/code-actions';
import { gymName, sar, shortDate } from '@/features/member/lib/format';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { ApiError } from '@/lib/api/api-error';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';

export default async function BookingPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { t, locale } = await getDictionary();
  const booking = await getMyBooking(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const m = t.member.booking;
  const ready = booking.status === 'ISSUED';
  const name = gymName(
    { nameEn: booking.place.gymNameEn, nameAr: booking.place.gymNameAr },
    locale,
  );
  const row = 'flex items-baseline justify-between gap-4 py-3';

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      <Link href="/bookings" className="text-sm text-ink-2 hover:text-ink print:hidden">
        ← {m.backToBookings}
      </Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{m.title}</h1>
        <BookingStatusChip status={booking.status} t={t} />
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* At the desk the member only says their mobile number; the code is a reference. */}
        <Card className="flex flex-col items-center p-8 text-center sm:p-10">
          <p className="text-lg font-semibold">{name}</p>
          <p className="text-sm text-ink-2">
            {booking.place.district} · {monthsLabel(t, booking.planMonths)}
          </p>
          {ready ? (
            <div className="mt-6 w-full rounded-xl bg-mint-soft px-5 py-4 text-start">
              <p className="font-semibold">{m.atTheDesk}</p>
              <p className="mt-1 text-sm text-ink-2">{m.atTheDeskBody}</p>
            </div>
          ) : null}
          <p className="mt-6 text-sm font-medium text-ink-2">{m.reference}</p>
          <p className="num mt-1 text-2xl font-bold tracking-[0.15em]" dir="ltr">
            {booking.code}
          </p>
          {ready ? (
            <div className="mt-8 w-full">
              <CodeActions
                code={booking.code}
                labels={{ copy: m.copy, copied: m.copied, share: m.share, print: m.print }}
              />
            </div>
          ) : null}
          {booking.status === 'PENDING_PAYMENT' ? (
            <Link
              href={`/bookings/${booking.id}/pay`}
              className={buttonClass('primary', 'lg', 'mt-8 w-full')}
            >
              {m.payNow}
            </Link>
          ) : null}
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="p-6">
            <h2 className="font-semibold">{m.details}</h2>
            <dl className="num mt-2 divide-y divide-line text-sm">
              <div className={row}>
                <dt className="text-ink-2">{m.gym}</dt>
                <dd className="font-medium">{name}</dd>
              </div>
              <div className={row}>
                <dt className="text-ink-2">{m.branch}</dt>
                <dd>{booking.place.district}</dd>
              </div>
              <div className={row}>
                <dt className="text-ink-2">{t.member.book.plan}</dt>
                <dd>{monthsLabel(t, booking.planMonths)}</dd>
              </div>
              {booking.paidAt ? (
                <div className={row}>
                  <dt className="text-ink-2">
                    {format(m.paid, { amount: sar(booking.totalAmount) })}
                  </dt>
                  <dd>{shortDate(booking.paidAt, locale)}</dd>
                </div>
              ) : null}
              {ready ? (
                <div className={row}>
                  <dt className="text-ink-2">{format(m.validUntil, { date: '' }).trim()}</dt>
                  <dd className="font-semibold">{shortDate(booking.expiresAt, locale)}</dd>
                </div>
              ) : null}
              {booking.refundedAt ? (
                <div className={row}>
                  <dt className="text-ink-2">{format(m.refunded, { date: '' }).trim()}</dt>
                  <dd>{shortDate(booking.refundedAt, locale)}</dd>
                </div>
              ) : null}
              {booking.confirmedAt ? (
                <div className={row}>
                  <dt className="text-ink-2">{m.status.CONFIRMED}</dt>
                  <dd>{shortDate(booking.confirmedAt, locale, true)}</dd>
                </div>
              ) : null}
            </dl>
          </Card>

          {ready ? (
            <Card className="p-6">
              <h2 className="font-semibold">{m.atTheGym}</h2>
              <ol className="mt-4 flex flex-col gap-3 text-sm">
                {m.steps.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint-soft text-xs font-bold text-brand-text">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </Card>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <Link
              href={`/gyms/${booking.place.gymId}?branch=${booking.place.branchId}`}
              className="text-sm font-medium text-brand-text hover:underline"
            >
              {m.gymPage} →
            </Link>
            {ready ? (
              <ActionButton
                action={cancelBooking.bind(null, booking.id)}
                label={m.cancel}
                confirm={m.confirmCancel}
                variant="danger"
                errors={t.errors as Readonly<Record<string, string>>}
              />
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
