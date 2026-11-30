'use client';

import { type ReactNode, useActionState, useEffect, useRef } from 'react';
import { type ActionResult } from '@/lib/api/action-result';
import { Alert } from './alert';
import { Button } from './button';

/**
 * A form posting to a server action `(previous, formData) => ActionResult`. Shows the API
 * error in the user's language, a success note, and resets after success if asked.
 */
export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel,
  successMessage,
  errors,
  resetOnSuccess = false,
  className = '',
  submitVariant = 'primary',
}: {
  readonly action: (
    previous: ActionResult<unknown> | null,
    formData: FormData,
  ) => Promise<ActionResult<unknown>>;
  readonly children: ReactNode;
  readonly submitLabel: string;
  readonly pendingLabel?: string;
  readonly successMessage?: string;
  readonly errors: Readonly<Record<string, string>>;
  readonly resetOnSuccess?: boolean;
  readonly className?: string;
  readonly submitVariant?: 'primary' | 'secondary' | 'dark';
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok === true && resetOnSuccess) form.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form ref={form} action={formAction} className={`flex flex-col gap-4 ${className}`}>
      {children}
      {state?.ok === false ? (
        <Alert tone="error">{errors[state.code] ?? errors.UNKNOWN ?? state.code}</Alert>
      ) : null}
      {state?.ok === true && successMessage ? <Alert tone="success">{successMessage}</Alert> : null}
      <div>
        <Button type="submit" variant={submitVariant} disabled={pending}>
          {pending ? (pendingLabel ?? submitLabel) : submitLabel}
        </Button>
      </div>
    </form>
  );
}
