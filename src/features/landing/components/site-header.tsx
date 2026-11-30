import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import { LanguageToggle } from '@/components/layout/language-toggle';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { type Locale } from '@/lib/i18n/locale';

export function SiteHeader({ t, locale }: { readonly t: Dictionary; readonly locale: Locale }) {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <nav className="mx-auto flex h-20 max-w-6xl items-center gap-8 px-6" aria-label="Main">
        <Link href="/" className="shrink-0" aria-label="Wazn home">
          <Logo tone="dark" className="h-9 w-auto" />
        </Link>
        <ul className="hidden items-center gap-7 text-sm text-on-dark-2 md:flex">
          <li>
            <a className="transition hover:text-on-dark" href="#members">
              {t.nav.members}
            </a>
          </li>
          <li>
            <a className="transition hover:text-on-dark" href="#how">
              {t.nav.how}
            </a>
          </li>
          <li>
            <a className="transition hover:text-on-dark" href="#gyms">
              {t.nav.gyms}
            </a>
          </li>
          <li>
            <a className="transition hover:text-on-dark" href="#faq">
              {t.nav.faq}
            </a>
          </li>
          <li>
            <a className="transition hover:text-on-dark" href="#partner">
              {t.nav.partner}
            </a>
          </li>
        </ul>
        <div className="ms-auto flex items-center gap-2">
          <LanguageToggle
            locale={locale}
            label={t.common.language}
            className="text-on-dark-2 hover:text-on-dark"
          />
          <Link href="/login" className="hidden px-3 text-sm font-medium text-on-dark sm:inline">
            {t.member.nav.signIn}
          </Link>
          <Link href="/gyms" className={buttonClass('primary', 'sm', 'px-4')}>
            {t.member.nav.explore}
          </Link>
        </div>
      </nav>
    </header>
  );
}
