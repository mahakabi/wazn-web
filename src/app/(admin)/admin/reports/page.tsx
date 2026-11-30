import { ActionButton } from '@/components/ui/action-button';
import { Card } from '@/components/ui/card';
import { getAdminReports } from '@/features/admin/api/admin-api';
import { FilterTabs } from '@/features/admin/components/filter-tabs';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate } from '@/features/portal/lib/format';
import { resolveReport } from '@/features/admin/api/admin-actions';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function ReportsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ resolved?: string }>;
}) {
  const resolved = (await searchParams).resolved === 'true';
  const [{ t, locale }, reports] = await Promise.all([getDictionary(), getAdminReports(resolved)]);
  const r = t.admin.reports;
  const errors = t.errors as Readonly<Record<string, string>>;
  return (
    <>
      <PageHeader title={r.title} subtitle={r.subtitle} />
      <FilterTabs
        active={resolved ? 'resolved' : 'open'}
        items={[
          { value: 'open', label: r.open, href: '/admin/reports' },
          { value: 'resolved', label: r.resolved, href: '/admin/reports?resolved=true' },
        ]}
      />
      {reports.length === 0 ? (
        <p className="text-sm text-ink-3">{r.empty}</p>
      ) : (
        <div className="flex flex-col gap-3">
          {reports.map((report) => (
            <Card key={report.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div className="min-w-0">
                <p className="font-semibold">{r.types[report.type]}</p>
                <p className="text-sm text-ink-2">
                  {report.gymNameEn} · {report.branchDistrict} ·{' '}
                  {formatDate(report.createdAt, locale, true)}
                </p>
                <p className="mt-2 max-w-2xl text-sm">{report.details}</p>
                <p className="mt-2 text-xs text-ink-3">
                  {r.reporter}: <span dir="ltr">{report.reporterEmail ?? '—'}</span>
                  {report.bookingCode ? (
                    <>
                      {' · '}
                      {r.booking}:{' '}
                      <span className="num" dir="ltr">
                        {report.bookingCode}
                      </span>
                    </>
                  ) : null}
                </p>
              </div>
              {report.resolved ? null : (
                <ActionButton
                  action={resolveReport.bind(null, report.id)}
                  label={r.resolve}
                  errors={errors}
                />
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
