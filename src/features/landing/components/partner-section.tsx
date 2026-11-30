import { Card } from '@/components/ui/card';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { PartnerForm } from './partner-form';

export function PartnerSection({ t }: { readonly t: Dictionary }) {
  return (
    <section id="partner" className="scroll-mt-20 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[1fr_1.4fr] lg:py-28">
        <div>
          <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            {t.partner.title}
          </h2>
          <p className="mt-4 text-lg text-ink-2">{t.partner.subtitle}</p>
          <ul className="mt-8 space-y-3 text-sm text-ink-2">
            {t.gyms.items.slice(2).map((item) => (
              <li key={item.title} className="flex gap-3">
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-600"
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-semibold text-ink">{item.title}.</strong> {item.body}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <Card className="p-6 sm:p-8">
          <PartnerForm t={t} />
        </Card>
      </div>
    </section>
  );
}
