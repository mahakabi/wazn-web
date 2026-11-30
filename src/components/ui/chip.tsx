import { type ReactNode } from 'react';

export type ChipTone = 'mint' | 'warning' | 'danger' | 'neutral' | 'dark' | 'muted';

const TONES: Record<ChipTone, { dot: string; chip: string }> = {
  mint: { dot: 'bg-mint-600', chip: 'bg-mint-soft text-brand-text' },
  warning: { dot: 'bg-warning', chip: 'bg-warning-soft text-warning' },
  danger: { dot: 'bg-danger', chip: 'bg-danger-soft text-danger' },
  neutral: { dot: 'bg-obsidian', chip: 'bg-raised text-ink' },
  dark: { dot: 'bg-mint', chip: 'bg-obsidian text-on-dark' },
  muted: { dot: 'bg-ink-3', chip: 'bg-raised text-ink-3' },
};

/** Status pill: dot + text, so meaning never relies on color alone. */
export function Chip({
  tone,
  children,
}: {
  readonly tone: ChipTone;
  readonly children: ReactNode;
}) {
  const style = TONES[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${style.chip}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {children}
    </span>
  );
}
