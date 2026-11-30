import { Faq } from '@/features/landing/components/faq';
import { GymsSection } from '@/features/landing/components/gyms-section';
import { Hero } from '@/features/landing/components/hero';
import { HowItWorks } from '@/features/landing/components/how-it-works';
import { MembersSection } from '@/features/landing/components/members-section';
import { PartnerSection } from '@/features/landing/components/partner-section';
import { SiteFooter } from '@/features/landing/components/site-footer';
import { SiteHeader } from '@/features/landing/components/site-header';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function HomePage() {
  const { t, locale } = await getDictionary();
  return (
    <>
      <SiteHeader t={t} locale={locale} />
      <main>
        <Hero t={t} locale={locale} />
        <MembersSection t={t} />
        <HowItWorks t={t} />
        <GymsSection t={t} />
        <Faq t={t} />
        <PartnerSection t={t} />
      </main>
      <SiteFooter t={t} />
    </>
  );
}
