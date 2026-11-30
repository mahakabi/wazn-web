'use client';

import { useState } from 'react';

/** Copy the code, share this page's link, or print it. */
export function CodeActions({
  code,
  labels,
}: {
  readonly code: string;
  readonly labels: { copy: string; copied: string; share: string; print: string };
}) {
  const [copied, setCopied] = useState(false);
  const button =
    'inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-3 text-sm font-semibold hover:border-ink-3';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked: the code is on screen anyway.
    }
  };

  const share = async () => {
    const url = window.location.href;
    if (typeof navigator.share === 'function') {
      await navigator.share({ title: code, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url).catch(() => undefined);
  };

  return (
    <div className="flex gap-2 print:hidden">
      <button type="button" onClick={copy} className={button}>
        {copied ? labels.copied : labels.copy}
      </button>
      <button type="button" onClick={share} className={button}>
        {labels.share}
      </button>
      <button type="button" onClick={() => window.print()} className={button}>
        {labels.print}
      </button>
    </div>
  );
}
