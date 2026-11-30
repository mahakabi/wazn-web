import { type ReactNode } from 'react';

type Tone = 'error' | 'success' | 'warning' | 'info';

const TONES: Record<Tone, string> = {
  error: 'bg-danger-soft text-danger border-danger/20',
  success: 'bg-mint-soft text-brand-text border-mint-600/20',
  warning: 'bg-warning-soft text-warning border-warning/20',
  info: 'bg-raised text-ink-2 border-line',
};

export function Alert({ tone, children }: { readonly tone: Tone; readonly children: ReactNode }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-md border px-4 py-3 text-sm ${TONES[tone]}`}
    >
      {children}
    </div>
  );
}
