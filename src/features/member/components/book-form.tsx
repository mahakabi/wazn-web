'use client';

import { useActionState, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { type ActionResult } from '@/lib/api/action-result';

export function BookForm({
  action,
  name,
  phone,
  labels,
  errors,
}: {
  readonly action: (
    previous: ActionResult<unknown> | null,
    formData: FormData,
  ) => Promise<ActionResult<unknown>>;
  readonly name: string;
  readonly phone: string;
  readonly labels: {
    name: string;
    phone: string;
    phoneHint: string;
    submit: string;
    loading: string;
  };
  readonly errors: Readonly<Record<string, string>>;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  // Controlled, so an error (e.g. mobile already used) doesn't wipe what was typed.
  const [nameValue, setName] = useState(name);
  const [phoneValue, setPhone] = useState(phone);
  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field label={labels.name} htmlFor="book-name">
        <Input
          id="book-name"
          name="name"
          value={nameValue}
          onChange={(event) => setName(event.target.value)}
          required
          minLength={2}
          maxLength={40}
          autoComplete="given-name"
        />
      </Field>
      <Field label={labels.phone} htmlFor="book-phone">
        <Input
          id="book-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          value={phoneValue}
          onChange={(event) => setPhone(event.target.value)}
          placeholder={labels.phoneHint}
          required
          autoComplete="tel"
          dir="ltr"
        />
      </Field>
      {state?.ok === false ? (
        <Alert tone="error">{errors[state.code] ?? errors.UNKNOWN}</Alert>
      ) : null}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? labels.loading : labels.submit}
      </Button>
    </form>
  );
}
