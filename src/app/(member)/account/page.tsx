import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { signOut } from '@/features/auth/api/auth-actions';
import { getMe } from '@/features/member/api/member-api';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function AccountPage() {
  const [{ t }, me] = await Promise.all([getDictionary(), getMe()]);
  const a = t.member.account;
  const nav = t.member.nav;
  const row = 'flex justify-between gap-4 py-3';
  const shortcut =
    'flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium hover:bg-raised';
  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">{a.title}</h1>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-6">
          <h2 className="font-semibold">{a.details}</h2>
          <dl className="mt-2 divide-y divide-line text-sm">
            <div className={row}>
              <dt className="text-ink-2">{a.email}</dt>
              <dd dir="ltr">{me.email ?? '—'}</dd>
            </div>
            <div className={row}>
              <dt className="text-ink-2">{a.name}</dt>
              <dd>{me.name ?? '—'}</dd>
            </div>
            <div className={row}>
              <dt className="text-ink-2">{a.phone}</dt>
              <dd dir="ltr">{me.phone ?? '—'}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-ink-3">{a.detailsNote}</p>
        </Card>
        <Card className="p-4">
          <h2 className="px-3 pb-2 pt-1 text-sm font-semibold text-ink-2">{a.shortcuts}</h2>
          <Link href="/bookings" className={shortcut}>
            {nav.bookings} <span aria-hidden="true">→</span>
          </Link>
          <Link href="/gyms" className={shortcut}>
            {nav.explore} <span aria-hidden="true">→</span>
          </Link>
          <form action={signOut} className="mt-2 border-t border-line pt-2">
            <button
              type="submit"
              className="w-full rounded-md px-3 py-2.5 text-start text-sm font-medium text-danger hover:bg-danger-soft"
            >
              {a.signOut}
            </button>
          </form>
        </Card>
      </div>
    </main>
  );
}
