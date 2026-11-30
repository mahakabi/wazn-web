'use client';

import { useEffect, useRef, useState } from 'react';

const VERSION = '1.15.0';
const SCRIPT = `https://cdn.moyasar.com/mpf/${VERSION}/moyasar.js`;
const STYLES = `https://cdn.moyasar.com/mpf/${VERSION}/moyasar.css`;

interface MoyasarGlobal {
  init(options: Record<string, unknown>): void;
}

function loadOnce(): Promise<MoyasarGlobal> {
  const ready = (window as unknown as { Moyasar?: MoyasarGlobal }).Moyasar;
  if (ready) return Promise.resolve(ready);
  if (!document.querySelector(`link[href="${STYLES}"]`)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = STYLES;
    document.head.appendChild(link);
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => {
      const loaded = (window as unknown as { Moyasar?: MoyasarGlobal }).Moyasar;
      if (loaded) resolve(loaded);
      else reject(new Error('Moyasar did not load'));
    };
    script.onerror = () => reject(new Error('Moyasar did not load'));
    document.head.appendChild(script);
  });
}

/**
 * Moyasar's hosted card form: the card goes straight to Moyasar (with 3-D Secure), then the
 * member comes back to /bookings/{id}/pay/return?id=… where the server checks the payment.
 */
export function MoyasarForm({
  bookingId,
  bookingCode,
  amountMinor,
  publishableKey,
  locale,
  failedLabel,
}: {
  readonly bookingId: string;
  readonly bookingCode: string;
  /** Halalas. */
  readonly amountMinor: number;
  readonly publishableKey: string;
  readonly locale: 'en' | 'ar';
  readonly failedLabel: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadOnce()
      .then((moyasar) => {
        if (cancelled || host.current === null) return;
        host.current.innerHTML = '';
        moyasar.init({
          element: '.mysr-form',
          amount: amountMinor,
          currency: 'SAR',
          description: `Wazn booking ${bookingCode}`,
          publishable_api_key: publishableKey,
          callback_url: `${window.location.origin}/bookings/${encodeURIComponent(bookingId)}/pay/return`,
          methods: ['creditcard'],
          supported_networks: ['mada', 'visa', 'mastercard'],
          language: locale,
          metadata: { booking_id: bookingId },
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [amountMinor, bookingCode, bookingId, locale, publishableKey]);

  return (
    <div>
      <div ref={host} className="mysr-form" />
      {failed ? (
        <p role="alert" className="text-sm text-danger">
          {failedLabel}
        </p>
      ) : null}
    </div>
  );
}
