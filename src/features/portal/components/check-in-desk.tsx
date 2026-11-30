'use client';

import { type FormEvent, useState, useTransition } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/field';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { errorMessage } from '@/lib/i18n/error-message';
import { format, type Locale } from '@/lib/i18n/locale';
import { confirmCode, findByPhone, verifyCode } from '../api/portal-actions';
import { type DeskBooking } from '../api/portal-types';
import { formatDate, formatInt } from '../lib/format';
import { monthsLabel } from './bookings-table';
import { StatusBadge } from './status-badge';

/** A mobile number: digits only once spaces, dashes and "+" are dropped (no WZ letters). */
const looksLikePhone = (value: string): boolean => /^\+?[\d\s\-٠-٩]{9,}$/.test(value.trim());

/**
 * Front desk: the member says their mobile number (or booking number); the desk sees the paid
 * booking, then checks them in.
 */
export function CheckInDesk({ t, locale }: { readonly t: Dictionary; readonly locale: Locale }) {
  const c = t.portal.checkIn;
  const [code, setCode] = useState('');
  const [booking, setBooking] = useState<DeskBooking | null>(null);
  const [choices, setChoices] = useState<readonly DeskBooking[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  const reset = () => {
    setCode('');
    setBooking(null);
    setChoices([]);
    setError(null);
    setDone(false);
  };

  const find = (event: FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      setError(null);
      setChoices([]);
      setBooking(null);
      if (looksLikePhone(code)) {
        const result = await findByPhone(code);
        if (!result.ok) setError(result.code);
        else if (result.data.length === 0) setError('NONE_FOR_PHONE');
        else if (result.data.length === 1) setBooking(result.data[0] ?? null);
        else setChoices(result.data);
        return;
      }
      const result = await verifyCode(code);
      if (result.ok) setBooking(result.data);
      else setError(result.code);
    });
  };

  const checkIn = () => {
    if (booking === null) return;
    startTransition(async () => {
      const result = await confirmCode(booking.code);
      if (result.ok) {
        setBooking(result.data);
        setDone(true);
      } else setError(result.code);
    });
  };

  const paid = booking?.paidAmount !== null && booking?.paidAmount !== undefined;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
      <Card className="p-6">
        <form onSubmit={find} className="flex flex-col gap-4">
          <Field label={c.code} htmlFor="code">
            <Input
              id="code"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              placeholder="05XXXXXXXX"
              autoComplete="off"
              autoFocus
              dir="ltr"
              className="num h-14 text-center text-2xl font-bold tracking-[0.15em]"
              aria-invalid={error !== null}
            />
          </Field>
          <Button type="submit" size="lg" disabled={pending || code.trim().length < 4}>
            {pending && booking === null ? t.common.loading : c.find}
          </Button>
        </form>
        {error ? (
          <div className="mt-4">
            <Alert tone="error">
              {error === 'NONE_FOR_PHONE' ? c.noneForPhone : errorMessage(t, error)}
            </Alert>
          </div>
        ) : null}
        {choices.length > 0 ? (
          <div className="mt-4">
            <p className="text-sm font-medium text-ink-2">{c.pick}</p>
            <ul className="mt-2 flex flex-col gap-2">
              {choices.map((choice) => (
                <li key={choice.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setBooking(choice);
                      setChoices([]);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-line px-4 py-3 text-start hover:bg-raised"
                  >
                    <span>
                      <span className="font-semibold">{choice.memberFirstName ?? '—'}</span>
                      <span className="block text-sm text-ink-2">
                        {monthsLabel(t, choice.planMonths)} · {choice.place.district}
                      </span>
                    </span>
                    <span className="num text-sm text-ink-3" dir="ltr">
                      {choice.code}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Card>

      {booking ? (
        <Card className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="num text-3xl font-bold tracking-[0.2em]" dir="ltr">
                {booking.code}
              </p>
              <p className="mt-1 text-lg font-semibold">
                {booking.memberFirstName ?? '—'}{' '}
                <span className="num text-sm font-normal text-ink-3" dir="ltr">
                  {booking.memberMaskedPhone}
                </span>
              </p>
              <p className="text-ink-2">{monthsLabel(t, booking.planMonths)}</p>
            </div>
            <StatusBadge status={booking.status} t={t} />
          </div>

          <div className="mt-6">
            {paid ? (
              <Alert tone="success">
                <strong className="num">
                  {format(c.paid, { amount: formatInt(booking.paidAmount ?? 0) })}
                </strong>
                {' · '}
                {c.nothingToCollect}
              </Alert>
            ) : (
              <Alert tone="error">{c.notPaid}</Alert>
            )}
          </div>

          {booking.status === 'ISSUED' ? (
            <p className="mt-3 text-sm text-ink-3">
              {format(c.validUntil, { date: formatDate(booking.expiresAt, locale) })}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            {done ? (
              <>
                <Alert tone="success">{c.done}</Alert>
                <Button variant="secondary" onClick={reset}>
                  {c.another}
                </Button>
              </>
            ) : booking.status === 'ISSUED' && paid ? (
              <Button size="lg" onClick={checkIn} disabled={pending}>
                {pending ? t.common.loading : c.confirm}
              </Button>
            ) : (
              <Button variant="secondary" onClick={reset}>
                {c.another}
              </Button>
            )}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
