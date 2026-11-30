'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

/** Re-centres the explore page on the visitor (browser geolocation; nothing is stored). */
export function LocateButton({
  label,
  busyLabel,
  deniedLabel,
}: {
  readonly label: string;
  readonly busyLabel: string;
  readonly deniedLabel: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [state, setState] = useState<'idle' | 'busy' | 'denied'>('idle');

  const locate = () => {
    if (!('geolocation' in navigator)) {
      setState('denied');
      return;
    }
    setState('busy');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next = new URLSearchParams(params);
        next.delete('city');
        next.set('lat', position.coords.latitude.toFixed(4));
        next.set('lng', position.coords.longitude.toFixed(4));
        setState('idle');
        router.push(`/gyms?${next}`);
      },
      () => setState('denied'),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  };

  return (
    <span className="inline-flex shrink-0 flex-col">
      <button
        type="button"
        onClick={locate}
        disabled={state === 'busy'}
        className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-3.5 py-2 text-sm font-medium hover:border-ink-3"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
        </svg>
        {state === 'busy' ? busyLabel : label}
      </button>
      {state === 'denied' ? <span className="mt-1 text-xs text-danger">{deniedLabel}</span> : null}
    </span>
  );
}
