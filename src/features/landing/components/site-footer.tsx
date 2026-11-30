import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { format } from '@/lib/i18n/locale';

export function SiteFooter({ t }: { readonly t: Dictionary }) {
  return (
    <footer className="bg-obsidian text-on-dark-2">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Logo tone="dark" className="h-8 w-auto" />
          <span className="text-sm">{t.footer.tagline}</span>
        </div>
        <nav className="flex flex-wrap gap-6 text-sm" aria-label="Footer">
          <a href="#members" className="hover:text-on-dark">
            {t.nav.members}
          </a>
          <a href="#gyms" className="hover:text-on-dark">
            {t.nav.gyms}
          </a>
          <a href="#faq" className="hover:text-on-dark">
            {t.nav.faq}
          </a>
          <Link href="/login" className="hover:text-on-dark">
            {t.nav.portal}
          </Link>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto flex max-w-6xl justify-between px-6 py-5 text-xs">
          <span>{format(t.footer.rights, { year: new Date().getFullYear() })}</span>
          <span>{t.footer.madeIn}</span>
        </p>
      </div>
    </footer>
  );
}
