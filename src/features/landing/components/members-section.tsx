import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { SectionHeading } from './section-heading';

const ICONS = [
  // receipt / total
  'M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21V3Zm3 5h4m-4 4h4',
  // scale / compare
  'M12 4v16M6 8l-3 6a3 3 0 0 0 6 0L6 8Zm12 0-3 6a3 3 0 0 0 6 0l-3-6ZM6 8h12',
  // lock
  'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6v-9Z',
  // bell
  'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Zm4 4h4',
] as const;

export function MembersSection({ t }: { readonly t: Dictionary }) {
  return (
    <section id="members" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24 lg:py-32">
      <SectionHeading eyebrow={t.members.eyebrow} title={t.members.title} />
      <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
        {t.members.items.map((item, index) => (
          <article key={item.title} className="bg-surface p-8">
            <svg
              viewBox="0 0 24 24"
              className="h-7 w-7 text-mint-600"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={ICONS[index] ?? ICONS[0]} />
            </svg>
            <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-2">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
