import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { type Locale } from '@/lib/i18n/locale';
import { BrowserMockup } from './browser-mockup';

export function Hero({ t, locale }: { readonly t: Dictionary; readonly locale: Locale }) {
  return (
    <section className="relative overflow-hidden bg-obsidian text-on-dark">
      {/* A soft mint glow for depth. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 end-[-10%] h-[620px] w-[620px] rounded-full bg-mint/20 blur-[120px]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-6 pb-24 pt-36 lg:grid-cols-[1fr_1.1fr] lg:pb-32 lg:pt-44">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-on-dark-2">
            <span className="h-1.5 w-1.5 rounded-full bg-mint" />
            {t.hero.eyebrow}
          </p>
          <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            {t.hero.title}
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-on-dark-2">
            {t.hero.subtitle}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/gyms" className={buttonClass('primary', 'lg')}>
              {t.hero.primary}
            </Link>
            <a
              href="#partner"
              className={buttonClass(
                'secondary',
                'lg',
                'border-white/15 bg-white/5 text-on-dark hover:bg-white/10',
              )}
            >
              {t.hero.secondary}
            </a>
          </div>
          <p className="mt-4 text-sm text-on-dark-2">{t.hero.appNote}</p>
        </div>
        <BrowserMockup locale={locale} />
      </div>
      <div className="relative border-t border-white/10">
        <dl className="mx-auto grid max-w-6xl grid-cols-1 divide-white/10 px-6 sm:grid-cols-3 sm:divide-x">
          {t.proof.map((item) => (
            <div key={item.label} className="flex items-baseline gap-3 py-6 sm:px-8 sm:first:ps-0">
              <dt className="sr-only">{item.label}</dt>
              <dd className="num text-2xl font-bold text-mint">{item.value}</dd>
              <dd className="text-sm text-on-dark-2">{item.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
