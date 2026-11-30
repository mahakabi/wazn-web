import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { LanguageToggle } from '@/components/layout/language-toggle';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { type Locale } from '@/lib/i18n/locale';

/** Light top bar for the member pages. Works down to 320px wide. */
export function MemberHeader({
  t,
  locale,
  signedIn,
}: {
  readonly t: Dictionary;
  readonly locale: Locale;
  readonly signedIn: boolean;
}) {
  const n = t.member.nav;
  return (
    <header className="sticky top-0 z-[1100] border-b border-line bg-surface/90 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6"
        aria-label="Main"
      >
        <Link href="/" aria-label="Wazn home" className="shrink-0">
          <Logo className="h-8 w-auto" />
        </Link>
        <div className="ms-auto flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link
            href="/gyms"
            aria-label={n.explore}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-2 text-ink-2 hover:text-ink"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 sm:hidden"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="hidden sm:inline">{n.explore}</span>
          </Link>
          {signedIn ? (
            <>
              <Link
                href="/bookings"
                aria-label={n.bookings}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-2 text-ink-2 hover:text-ink"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 sm:hidden"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V7Z" />
                  <path d="M14 5v12" strokeDasharray="2 2" />
                </svg>
                <span className="hidden sm:inline">{n.bookings}</span>
              </Link>
              <Link
                href="/account"
                aria-label={n.account}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-raised text-ink"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21a8 8 0 0 1 16 0" />
                </svg>
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="whitespace-nowrap rounded-md bg-obsidian px-3 py-2 text-on-dark"
            >
              {n.signIn}
            </Link>
          )}
          <LanguageToggle
            locale={locale}
            label={t.common.language}
            className="text-ink-2 hover:text-ink"
          />
        </div>
      </nav>
    </header>
  );
}
