'use client';

import { useActionState, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { type ActionResult } from '@/lib/api/action-result';

type Method = 'MADA' | 'APPLE_PAY' | 'CARD';

/** Groups digits in fours as the member types (display only; the server strips spaces). */
function groupDigits(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function PayForm({
  action,
  labels,
  errors,
}: {
  readonly action: (
    previous: ActionResult<unknown> | null,
    formData: FormData,
  ) => Promise<ActionResult<unknown>>;
  readonly labels: {
    method: string;
    mada: string;
    applePay: string;
    card: string;
    cardNumber: string;
    submit: string;
    loading: string;
  };
  readonly errors: Readonly<Record<string, string>>;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [method, setMethod] = useState<Method>('MADA');
  const [card, setCard] = useState('');
  const options: { value: Method; label: string }[] = [
    { value: 'MADA', label: labels.mada },
    { value: 'APPLE_PAY', label: labels.applePay },
    { value: 'CARD', label: labels.card },
  ];

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium text-ink-2">{labels.method}</legend>
        <div className="grid grid-cols-3 gap-2">
          {options.map((option) => (
            <label
              key={option.value}
              className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                method === option.value
                  ? 'border-obsidian bg-obsidian text-on-dark'
                  : 'border-line bg-surface hover:border-ink-3'
              }`}
            >
              <input
                type="radio"
                name="method"
                value={option.value}
                checked={method === option.value}
                onChange={() => setMethod(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>
      {method === 'APPLE_PAY' ? null : (
        <Field label={labels.cardNumber} htmlFor="card-number">
          <Input
            id="card-number"
            name="cardNumber"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="4111 1111 1111 1111"
            value={card}
            onChange={(event) => setCard(groupDigits(event.target.value))}
            required
            dir="ltr"
            className="num tracking-wider"
          />
        </Field>
      )}
      {state?.ok === false ? (
        <Alert tone="error">{errors[state.code] ?? errors.UNKNOWN}</Alert>
      ) : null}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? labels.loading : labels.submit}
      </Button>
    </form>
  );
}
