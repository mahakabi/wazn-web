import Link from 'next/link';
import { Avatar } from '@/components/ui/avatar';
import { redirect } from 'next/navigation';
import { type ReactNode } from 'react';
import { Alert } from '@/components/ui/alert';
import { Logo } from '@/components/ui/logo';
import { LanguageToggle } from '@/components/layout/language-toggle';
import { getMe } from '@/features/admin/api/admin-api';
import { signOut } from '@/features/auth/api/auth-actions';
import { type NavItem, SidebarNav } from '@/features/portal/components/sidebar-nav';
import { ApiError } from '@/lib/api/api-error';
import { getDictionary } from '@/lib/i18n/get-dictionary';

const ICONS = {
  overview: 'M4 13h6V4H4v9Zm0 7h6v-4H4v4Zm10 0h6v-9h-6v9Zm0-16v4h6V4h-6Z',
  partners:
    'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm10-2v6m3-3h-6',
  gyms: 'M3 21h18M5 21V8l7-4 7 4v13M9 21v-5h6v5',
  prices: 'M20 12 12 20l-8-8V4h8l8 8ZM8 8h.01',
  offers: 'M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  discover: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm10 17-5.2-5.2M11 8v6m-3-3h6',
  intake:
    'M12 3v3m0 12v3M3 12h3m12 0h3M7 7l1.5 1.5m7 7L17 17M7 17l1.5-1.5m7-7L17 7M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  bookings: 'M7 4h10a1 1 0 0 1 1 1v15l-3-2-3 2-3-2-3 2V5a1 1 0 0 1 1-1Zm2 5h6m-6 4h4',
  payouts: 'M3 7h18v10H3V7Zm0 4h18M7 15h3',
  reports: 'M5 21V4m0 0h11l-2 4 2 4H5',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z',
} as const;

export default async function AdminLayout({ children }: { readonly children: ReactNode }) {
  const { t, locale } = await getDictionary();
  const me = await getMe().catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 401) redirect('/login?from=/admin');
    throw error;
  });

  if (me.role !== 'ADMIN') {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-6">
        <Logo className="h-10 w-auto self-start" />
        <Alert tone="warning">{t.admin.notAdmin}</Alert>
        <form action={signOut}>
          <button className="text-sm font-medium text-ink-2 hover:text-ink" type="submit">
            {t.admin.nav.signOut}
          </button>
        </form>
      </main>
    );
  }

  const n = t.admin.nav;
  const items: NavItem[] = [
    { href: '/admin', label: n.overview, icon: ICONS.overview, exact: true },
    { href: '/admin/partners', label: n.partners, icon: ICONS.partners },
    { href: '/admin/gyms', label: n.gyms, icon: ICONS.gyms },
    { href: '/admin/prices', label: n.prices, icon: ICONS.prices },
    { href: '/admin/discover', label: n.discover, icon: ICONS.discover },
    { href: '/admin/intake', label: n.intake, icon: ICONS.intake },
    { href: '/admin/offers', label: n.offers, icon: ICONS.offers },
    { href: '/admin/bookings', label: n.bookings, icon: ICONS.bookings },
    { href: '/admin/payouts', label: n.payouts, icon: ICONS.payouts },
    { href: '/admin/reports', label: n.reports, icon: ICONS.reports },
    { href: '/admin/settings', label: n.settings, icon: ICONS.settings },
  ];

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="flex flex-col gap-4 bg-obsidian px-4 py-4 text-on-dark lg:sticky lg:top-0 lg:h-dvh lg:gap-6 lg:py-5">
        <div className="flex items-center justify-between px-2">
          <Link href="/" aria-label="Wazn home">
            <Logo tone="dark" className="h-8 w-auto" />
          </Link>
          <div className="flex items-center gap-4">
            <LanguageToggle
              locale={locale}
              label={t.common.language}
              className="text-on-dark-2 hover:text-on-dark"
            />
            <form action={signOut} className="lg:hidden">
              <button type="submit" className="text-sm text-on-dark-2 hover:text-on-dark">
                {n.signOut}
              </button>
            </form>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2 lg:py-3">
          <Avatar name={me.name ?? me.email ?? 'W'} seed={me.email ?? me.id} className="h-10 w-10 text-base" />
          <div className="min-w-0">
            <p className="font-semibold">{t.admin.badge}</p>
            <p className="truncate text-xs text-on-dark-2" dir="ltr">
              {me.email}
            </p>
          </div>
        </div>
        <nav aria-label="Admin">
          <SidebarNav items={items} />
        </nav>
        <form action={signOut} className="mt-auto hidden lg:block">
          <button
            type="submit"
            className="w-full rounded-md px-3 py-2.5 text-start text-sm text-on-dark-2 transition hover:bg-white/5 hover:text-on-dark"
          >
            {n.signOut}
          </button>
        </form>
      </aside>
      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
