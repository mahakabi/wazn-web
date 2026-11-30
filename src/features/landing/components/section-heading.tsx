interface SectionHeadingProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly align?: 'start' | 'center';
}

export function SectionHeading({ eyebrow, title, subtitle, align = 'start' }: SectionHeadingProps) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className="text-sm font-semibold text-brand-text">{eyebrow}</p>
      <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {subtitle ? <p className="mt-4 text-pretty text-lg text-ink-2">{subtitle}</p> : null}
    </div>
  );
}
