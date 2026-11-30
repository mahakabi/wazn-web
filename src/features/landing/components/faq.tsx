import { type Dictionary } from '@/lib/i18n/dictionaries/en';

export function Faq({ t }: { readonly t: Dictionary }) {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-6 py-24 lg:py-28">
      <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">{t.faq.title}</h2>
      <div className="mt-12 divide-y divide-line rounded-lg border border-line bg-surface">
        {t.faq.items.map((item) => (
          <details
            key={item.q}
            className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {item.q}
              <span
                aria-hidden="true"
                className="text-xl text-ink-3 transition group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-3 leading-relaxed text-ink-2">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
