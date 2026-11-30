import Link from 'next/link';
import { type ReactNode } from 'react';
import { Alert } from '@/components/ui/alert';
import { Avatar } from '@/components/ui/avatar';
import { Logo } from '@/components/ui/logo';
import { LanguageToggle } from '@/components/layout/language-toggle';
import { signOut } from '@/features/auth/api/auth-actions';
import { type PortalPermission } from '@/features/portal/api/portal-types';
import { type NavItem, SidebarNav } from '@/features/portal/components/sidebar-nav';
import { loadPortalContext } from '@/features/portal/lib/portal-session';
import { getDictionary } from '@/lib/i18n/get-dictionary';

const ICONS = {
  overview: 'M4 13h6V4H4v9Zm0 7h6v-4H4v4Zm10 0h6v-9h-6v9Zm0-16v4h6V4h-6Z',
  checkIn:
    'M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2M8 12l3 3 5-6',
  bookings: 'M7 4h10a1 1 0 0 1 1 1v15l-3-2-3 2-3-2-3 2V5a1 1 0 0 1 1-1Zm2 5h6m-6 4h4',
  profile:
    'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Zm0 4h16M9 15a2 2 0 1 0 0-.01',
  posts: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm5 5v6l5-3-5-3Z',
  pricing: 'M20 12 12 20l-8-8V4h8l8 8ZM8 8h.01',
  coupons:
    'M4 8a2 2 0 0 0 0 4v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4a2 2 0 0 1 0-4V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v3Zm6-1 4 6m-4 0h.01M14 7h.01',
  payouts: 'M3 7h18v10H3V7Zm0 4h18M7 15h3',
  team: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1m6-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 9v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
} as const;

export default async function PortalLayout({ children }: { readonly children: ReactNode }) {
  const { t, locale } = await getDictionary();
  const context = await loadPortalContext();

  if (context === null) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-6">
        <Logo className="h-10 w-auto self-start" />
        <Alert tone="warning">{t.auth.notStaff}</Alert>
        <form action={signOut}>
          <button className="text-sm font-medium text-ink-2 hover:text-ink" type="submit">
            {t.portal.nav.signOut}
          </button>
        </form>
      </main>
    );
  }

  const n = t.portal.nav;
  const allowed = (permission: PortalPermission) => context.permissions.includes(permission);
  const items: NavItem[] = [
    ...(allowed('VIEW_OVERVIEW')
      ? [{ href: '/portal', label: n.overview, icon: ICONS.overview }]
      : []),
    { href: '/portal/check-in', label: n.checkIn, icon: ICONS.checkIn },
    ...(allowed('VIEW_BOOKINGS')
      ? [{ href: '/portal/bookings', label: n.bookings, icon: ICONS.bookings }]
      : []),
    ...(allowed('VIEW_OVERVIEW')
      ? [{ href: '/portal/profile', label: n.profile, icon: ICONS.profile }]
      : []),
    ...(allowed('MANAGE_POSTS')
      ? [{ href: '/portal/posts', label: n.posts, icon: ICONS.posts }]
      : []),
    ...(allowed('MANAGE_PRICING')
      ? [{ href: '/portal/pricing', label: n.pricing, icon: ICONS.pricing }]
      : []),
    ...(allowed('MANAGE_COUPONS')
      ? [{ href: '/portal/coupons', label: n.coupons, icon: ICONS.coupons }]
      : []),
    ...(allowed('VIEW_PAYOUTS')
      ? [{ href: '/portal/payouts', label: n.payouts, icon: ICONS.payouts }]
      : []),
    ...(allowed('MANAGE_STAFF') ? [{ href: '/portal/team', label: n.team, icon: ICONS.team }] : []),
  ];
  const { access } = context;
  const gymName = locale === 'ar' ? access.gymNameAr : access.gymNameEn;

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
          <Avatar name={gymName} seed={access.gymId} className="h-10 w-10 text-base" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{gymName}</p>
            <p className="text-xs text-on-dark-2">
              {t.portal.roles[access.role]}
              {access.branchDistrict ? ` · ${access.branchDistrict}` : ''}
            </p>
          </div>
        </div>
        <nav aria-label="Portal">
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
