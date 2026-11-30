import { Alert } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { getDiscoveries, getDiscoveryRuns } from '@/features/admin/api/admin-api';
import { type DiscoveryStatus } from '@/features/admin/api/discovery-types';
import { DiscoveryCard } from '@/features/admin/components/discovery-card';
import { FilterTabs } from '@/features/admin/components/filter-tabs';
import { DiscoveryLive } from '@/features/admin/components/run-discovery-button';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate } from '@/features/portal/lib/format';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';

const STATUSES: readonly DiscoveryStatus[] = ['PENDING', 'APPROVED', 'REJECTED'];

export default async function DiscoverPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ status?: string }>;
}) {
  const { status: raw } = await searchParams;
  const status = STATUSES.find((value) => value === raw) ?? 'PENDING';
  const [{ t, locale }, items, { enabled, runs }] = await Promise.all([
    getDictionary(),
    getDiscoveries(status),
    getDiscoveryRuns(),
  ]);
  const d = t.admin.discover;
  const errors = t.errors as Readonly<Record<string, string>>;
  const last = runs[0];

  return (
    <>
      <PageHeader title={d.title} subtitle={d.subtitle} />
      {!enabled ? (
        <div className="mb-6">
          <Alert tone="warning">{d.off}</Alert>
        </div>
      ) : null}
      <div className="mb-8">
        <DiscoveryLive
          enabled={enabled}
          copy={d}
          errors={errors}
          lastRun={
            last === undefined
              ? null
              : { id: last.id, startedAt: last.startedAt, finished: last.finishedAt !== null }
          }
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex flex-col gap-4">
          <FilterTabs
            active={status}
            items={STATUSES.map((value) => ({
              value,
              label: d.tabs[value],
              href: `/admin/discover?status=${value}`,
            }))}
          />
          {items.length === 0 ? (
            <Card className="px-6 py-10 text-sm text-ink-3">{d.empty}</Card>
          ) : (
            items.map((item) => <DiscoveryCard key={item.id} item={item} t={t} />)
          )}
        </div>
        <Card className="p-5 lg:sticky lg:top-6">
          <h2 className="font-semibold">{d.lastRuns}</h2>
          {runs.length === 0 ? (
            <p className="mt-2 text-sm text-ink-3">{d.noRuns}</p>
          ) : (
            <ul className="mt-3 flex flex-col divide-y divide-line text-sm">
              {runs.map((run) => (
                <li key={run.id} className="py-2.5">
                  <p className="flex justify-between gap-2">
                    <span className="num">{formatDate(run.startedAt, locale, true)}</span>
                    <span className="text-ink-3">
                      {run.trigger === 'SCHEDULE' ? d.scheduled : d.manual}
                    </span>
                  </p>
                  <p className="num text-ink-2">
                    {run.finishedAt === null
                      ? '…'
                      : format(d.runLine, {
                          searches: run.searches,
                          found: run.found,
                          added: run.added,
                        })}
                  </p>
                  {run.error ? <p className="mt-1 text-xs text-danger">{run.error}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
