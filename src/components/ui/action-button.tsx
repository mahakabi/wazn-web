'use client';

import { useState, useTransition } from 'react';
import { type ActionResult } from '@/lib/api/action-result';
import { format } from '@/lib/i18n/locale';
import { Button } from './button';

/** The string and number fields of an action's result, for the success template. */
function fields(data: unknown): Record<string, string | number> {
  if (typeof data !== 'object' || data === null) return {};
  return Object.fromEntries(
    Object.entries(data).filter(
      (entry): entry is [string, string | number] =>
        typeof entry[1] === 'string' || typeof entry[1] === 'number',
    ),
  );
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'dark' | 'danger';

/** One-click server action (approve, verify, remove…) with pending and error states. */
export function ActionButton({
  action,
  label,
  pendingLabel,
  confirm,
  variant = 'secondary',
  success,
  errors,
}: {
  readonly action: () => Promise<ActionResult<unknown>>;
  /** Message after it worked; {key} is filled from the action's result (a plain object). */
  readonly success?: string;
  readonly label: string;
  readonly pendingLabel?: string;
  readonly confirm?: string;
  readonly variant?: Variant;
  /** Error code → message (the dictionary's `errors`). */
  readonly errors: Readonly<Record<string, string>>;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button
        size="sm"
        variant={variant}
        disabled={pending}
        onClick={() => {
          if (confirm !== undefined && !window.confirm(confirm)) return;
          start(async () => {
            const result = await action();
            setError(result.ok ? null : (errors[result.code] ?? errors.UNKNOWN ?? result.code));
            setDone(
              result.ok && success !== undefined
                ? format(success, fields(result.data))
                : null,
            );
          });
        }}
      >
        {pending ? (pendingLabel ?? label) : label}
      </Button>
      {error ? (
        <span role="alert" className="max-w-56 whitespace-normal text-xs text-danger">
          {error}
        </span>
      ) : null}
      {done ? (
        <span role="status" className="max-w-56 whitespace-normal text-xs text-brand-text">
          {done}
        </span>
      ) : null}
    </span>
  );
}
