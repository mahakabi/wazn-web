import { type ComponentProps } from 'react';

export function Card({ className = '', ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={`rounded-lg border border-line bg-surface shadow-[var(--shadow-card)] ${className}`}
      {...props}
    />
  );
}
