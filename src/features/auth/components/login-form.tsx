'use client';

import { useActionState, useEffect, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { errorMessage } from '@/lib/i18n/error-message';
import { format } from '@/lib/i18n/locale';
import { type AuthState, authenticate } from '../api/auth-actions';

const INITIAL: AuthState = { step: 'email' };

/** Demo deployments only (matches DEMO_OTP_CODE in the API). */
const DEMO_CODE = process.env.NEXT_PUBLIC_DEMO_OTP_CODE ?? '';

function useCountdown(state: AuthState): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (state.step !== 'code') return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [state]);
  if (state.step !== 'code') return 0;
  return Math.max(0, Math.ceil((state.sentAt + state.resendAfterSeconds * 1000 - now) / 1000));
}

export function LoginForm({ t, from }: { readonly t: Dictionary; readonly from: string }) {
  const [state, action, pending] = useActionState(authenticate, INITIAL);
  const wait = useCountdown(state);
  const error =
    state.error === 'NOT_GYM_STAFF'
      ? t.auth.notStaff
      : state.error
        ? errorMessage(t, state.error)
        : null;

  if (state.step === 'email') {
    return (
      <form action={action} className="flex flex-col gap-5">
        <input type="hidden" name="intent" value="send" />
        <Field label={t.auth.email} htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            autoFocus
            dir="ltr"
            aria-invalid={error !== null}
          />
        </Field>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? t.common.loading : t.auth.sendCode}
        </Button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-ink-2">{format(t.auth.codeSent, { email: state.email })}</p>
      {DEMO_CODE ? (
        <p className="rounded-md bg-mint-soft px-3 py-2 text-sm font-medium text-brand-text">
          {format(t.auth.demoCode, { code: DEMO_CODE })}
        </p>
      ) : null}
      <form action={action} className="flex flex-col gap-5">
        <input type="hidden" name="intent" value="verify" />
        <input type="hidden" name="from" value={from} />
        <Field label={t.auth.code} htmlFor="code">
          <Input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            required
            autoFocus
            dir="ltr"
            className="num text-center text-2xl tracking-[0.5em]"
            aria-invalid={error !== null}
          />
        </Field>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? t.common.loading : t.auth.verify}
        </Button>
      </form>
      <div className="flex items-center justify-between text-sm">
        <form action={action}>
          <input type="hidden" name="intent" value="restart" />
          <button type="submit" className="font-medium text-ink-2 hover:text-ink">
            {t.auth.changeEmail}
          </button>
        </form>
        <form action={action}>
          <input type="hidden" name="intent" value="resend" />
          <button
            type="submit"
            disabled={wait > 0 || pending}
            className="font-medium text-brand-text disabled:text-ink-3"
          >
            {wait > 0 ? format(t.auth.resendIn, { seconds: wait }) : t.auth.resend}
          </button>
        </form>
      </div>
    </div>
  );
}
