import { type ReactNode } from 'react';

export function StatCard({
  label,
  value,
  note,
  emphasis = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly note?: ReactNode;
  readonly emphasis?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-5 ${emphasis ? 'border-obsidian bg-obsidian text-on-dark' : 'border-line bg-surface'}`}
    >
      <p className={`text-sm ${emphasis ? 'text-on-dark-2' : 'text-ink-2'}`}>{label}</p>
      <p className="num mt-2 text-3xl font-bold tracking-tight">{value}</p>
      {note ? (
        <p className={`mt-1 text-xs ${emphasis ? 'text-on-dark-2' : 'text-ink-3'}`}>{note}</p>
      ) : null}
    </div>
  );
}
