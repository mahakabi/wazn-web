import { notFound, redirect } from 'next/navigation';
import { ActionButton } from '@/components/ui/action-button';
import { ActionForm } from '@/components/ui/action-form';
import { Alert } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/field';
import { applyCoupon, payBooking, removeCoupon } from '@/features/member/api/member-actions';
import { getCheckout, getMyBooking } from '@/features/member/api/member-api';
import { HoldTimer } from '@/features/member/components/hold-timer';
import { MoyasarForm } from '@/features/member/components/moyasar-form';
import { PayForm } from '@/features/member/components/pay-form';
import { gymName, sar } from '@/features/member/lib/format';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { ApiError } from '@/lib/api/api-error';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';

/** The 15-minute hold is over (checked per request on the server). */
function isPast(iso: string): boolean {
  return new Date(iso).getTime() <= Date.now();
}

export default async function PayPage({ params }: { readonly params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { t, locale } = await getDictionary();
  const checkout = await getCheckout();
  const booking = await getMyBooking(id).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  if (booking.status !== 'PENDING_PAYMENT') redirect(`/bookings/${booking.id}`);
  const p = t.member.pay;
  const b = t.member.book;
  const errors = t.errors as Readonly<Record<string, string>>;
  const expired = isPast(booking.expiresAt);
  const row = 'flex items-baseline justify-between gap-4 py-2';
  const name = gymName(
    { nameEn: booking.place.gymNameEn, nameAr: booking.place.gymNameAr },
    locale,
  );

  const summary = (
    <Card className="p-6">
      <h2 className="font-semibold">{p.summary}</h2>
      <p className="mt-1 text-sm text-ink-2">
        {name} · {booking.place.district}
      </p>
      <dl className="num mt-3 divide-y divide-line text-sm">
        <div className={row}>
          <dt className="text-ink-2">{b.plan}</dt>
          <dd>{monthsLabel(t, booking.planMonths)}</dd>
        </div>
        <div className={row}>
          <dt className="text-ink-2">{b.price}</dt>
          <dd>
            {sar(booking.lockedPrice)} {t.common.sar}
          </dd>
        </div>
        {booking.discount > 0 ? (
          <div className={row}>
            <dt className="text-brand-text">
              {format(p.couponLine, { code: booking.couponCode ?? '' })}
            </dt>
            <dd className="text-brand-text" dir="ltr">
              −{sar(booking.discount)} {t.common.sar}
            </dd>
          </div>
        ) : null}
        <div className={row}>
          <dt className="text-ink-2">{b.joiningFee}</dt>
          <dd>
            {sar(booking.joiningFee)} {t.common.sar}
          </dd>
        </div>
        <div className={`${row} pt-3`}>
          <dt className="font-semibold">{b.total}</dt>
          <dd className="text-xl font-bold">
            {sar(booking.totalAmount)} {t.common.sar}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-ink-3">{p.secure}</p>
    </Card>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">{p.title}</h1>
      <div className="mt-4 max-w-xl">
        {expired ? (
          <Alert tone="warning">{p.expired}</Alert>
        ) : (
          <HoldTimer expiresAt={booking.expiresAt} template={p.hold} />
        )}
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-6">
          {expired ? null : (
            <>
              <Card className="p-6">
                <h2 className="mb-4 font-semibold">{p.coupon}</h2>
                {booking.couponCode ? (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-brand-text">
                      {format(p.couponLine, { code: booking.couponCode })}
                    </span>
                    <ActionButton
                      action={removeCoupon.bind(null, booking.id)}
                      label={p.remove}
                      errors={errors}
                    />
                  </div>
                ) : (
                  <ActionForm
                    action={applyCoupon.bind(null, booking.id)}
                    submitLabel={p.apply}
                    errors={errors}
                    submitVariant="secondary"
                    className="!gap-3 sm:max-w-md"
                  >
                    <Input
                      name="code"
                      aria-label={p.coupon}
                      placeholder={p.coupon}
                      required
                      minLength={3}
                      maxLength={20}
                      className="num uppercase tracking-wider"
                      dir="ltr"
                      autoComplete="off"
                    />
                  </ActionForm>
                )}
              </Card>

              <Card className="p-6">
                <h2 className="mb-4 font-semibold">{p.payment}</h2>
                {checkout.provider === 'moyasar' ? (
                  <>
                    <MoyasarForm
                      bookingId={booking.id}
                      bookingCode={booking.code}
                      amountMinor={Math.round(booking.totalAmount * 100)}
                      publishableKey={checkout.publishableKey}
                      locale={locale}
                      failedLabel={p.formFailed}
                    />
                    {checkout.publishableKey.startsWith('pk_test_') ? (
                      <p className="mt-4 text-xs text-ink-3">{p.sandbox}</p>
                    ) : null}
                  </>
                ) : (
                  <>
                    <PayForm
                      action={payBooking.bind(null, booking.id)}
                      errors={errors}
                      labels={{
                        method: p.method,
                        mada: p.mada,
                        applePay: p.applePay,
                        card: p.card,
                        cardNumber: p.cardNumber,
                        submit: format(p.submit, { amount: sar(booking.totalAmount) }),
                        loading: t.common.loading,
                      }}
                    />
                    <p className="mt-4 text-xs text-ink-3">{p.testMode}</p>
                  </>
                )}
              </Card>
            </>
          )}
        </div>
        <aside className="lg:sticky lg:top-24">{summary}</aside>
      </div>
    </main>
  );
}
