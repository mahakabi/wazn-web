import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { SectionHeading } from './section-heading';

export function HowItWorks({ t }: { readonly t: Dictionary }) {
  return (
    <section id="how" className="scroll-mt-20 border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-6 py-24 lg:py-28">
        <SectionHeading eyebrow={t.how.eyebrow} title={t.how.title} />
        <ol className="mt-14 grid gap-10 md:grid-cols-3">
          {t.how.steps.map((step, index) => (
            <li key={step.title} className="relative">
              <span className="num grid h-11 w-11 place-items-center rounded-full bg-obsidian text-base font-bold text-mint">
                {index + 1}
              </span>
              <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-2">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 flex flex-wrap items-center gap-4 rounded-lg bg-raised p-5">
          <span
            className="num rounded-md bg-obsidian px-4 py-2 text-xl font-bold tracking-[0.3em] text-mint"
            dir="ltr"
          >
            WZ-7K42
          </span>
          <p className="text-sm text-ink-2">{t.how.steps[2]?.body}</p>
        </div>
      </div>
    </section>
  );
}
