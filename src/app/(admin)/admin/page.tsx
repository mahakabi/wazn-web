import Link from 'next/link';
import { getAdminOverview } from '@/features/admin/api/admin-api';
import { PageHeader } from '@/features/portal/components/page-header';
import { StatCard } from '@/features/portal/components/stat-card';
import { formatInt, formatSarDecimal } from '@/features/portal/lib/format';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';

export default async function AdminOverviewPage() {
  const [{ t }, overview] = await Promise.all([getDictionary(), getAdminOverview()]);
  const o = t.admin.overview;
  const todo = [
    {
      label: o.newRequests,
      value: overview.newPartnerRequests,
      href: '/admin/partners?status=NEW',
    },
    { label: o.offersToReview, value: overview.offersToReview, href: '/admin/offers' },
    { label: o.stalePlans, value: overview.stalePlans, href: '/admin/prices' },
    { label: o.openReports, value: overview.openReports, href: '/admin/reports' },
    { label: o.dueInvoices, value: overview.dueInvoices, href: '/admin/payouts' },
  ];

  return (
    <>
      <PageHeader title={o.title} subtitle={o.subtitle} />
      <h2 className="mb-3 text-sm font-semibold text-ink-2">{o.todo}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {todo.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`flex h-full flex-col justify-between gap-3 rounded-lg border p-4 transition hover:border-ink-3 ${
                item.value > 0 ? 'border-warning/30 bg-warning-soft' : 'border-line bg-surface'
              }`}
            >
              <span className="text-sm text-ink-2">{item.label}</span>
              <span className="flex items-end justify-between">
                <span className="num text-3xl font-bold">{formatInt(item.value)}</span>
                <span className="text-sm font-medium text-brand-text">{o.open} →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mb-3 mt-10 text-sm font-semibold text-ink-2">{o.last30}</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={o.gyms}
          value={formatInt(overview.gyms.partner + overview.gyms.listed + overview.gyms.draft)}
          note={format(o.gymsNote, {
            partner: overview.gyms.partner,
            listed: overview.gyms.listed,
            draft: overview.gyms.draft,
          })}
        />
        <StatCard
          label={o.bookings}
          value={formatInt(overview.bookings)}
          note={`${formatInt(overview.checkIns)} ${o.checkIns}`}
        />
        <StatCard label={o.gmv} value={`${formatInt(overview.gmv)} ${t.common.sar}`} />
        <StatCard
          emphasis
          label={o.commission}
          value={`${formatSarDecimal(overview.commission)} ${t.common.sar}`}
        />
      </div>
    </>
  );
}
