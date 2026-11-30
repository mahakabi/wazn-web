'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

/** "Price held for 12:34", counting down to the end of the 15-minute hold. */
export function HoldTimer({
  expiresAt,
  template,
}: {
  readonly expiresAt: string;
  readonly template: string;
}) {
  const router = useRouter();
  const end = new Date(expiresAt).getTime();
  const [left, setLeft] = useState(() => Math.max(0, end - Date.now()));
  useEffect(() => {
    const timer = setInterval(() => {
      const next = Math.max(0, end - Date.now());
      setLeft(next);
      if (next === 0) {
        clearInterval(timer);
        router.refresh();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [end, router]);
  const minutes = Math.floor(left / 60_000);
  const seconds = Math.floor((left % 60_000) / 1000);
  const time = `${minutes}:${String(seconds).padStart(2, '0')}`;
  return (
    <p
      className="num rounded-lg bg-warning-soft px-4 py-3 text-sm font-medium text-warning"
      role="timer"
    >
      {template.replace('{time}', time)}
    </p>
  );
}
