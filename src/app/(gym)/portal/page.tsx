import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { getOverview, getPosts } from '@/features/portal/api/portal-api';
import type { PortalOverview } from '@/features/portal/api/portal-types';
import { REELS_ENABLED } from '@/lib/features';
import { BookingsTable } from '@/features/portal/components/bookings-table';
import { DailyChart } from '@/features/portal/components/daily-chart';
import { PageHeader } from '@/features/portal/components/page-header';
import { StatCard } from '@/features/portal/components/stat-card';
import {
  formatCompact,
  formatInt,
  formatPercent,
  formatSarDecimal,
} from '@/features/portal/lib/format';
import { requirePermission } from '@/features/portal/lib/portal-session';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';
import { mediaUrl } from '@/lib/media-url';

/** The most-viewed posts. While reels are off, the most-viewed photos instead. */
async function topPosts(overview: PortalOverview): Promise<PortalOverview['topPosts']> {
  if (REELS_ENABLED) return overview.topPosts;
  const posts = await getPosts().catch(() => []);
  return posts
    .filter((post) => post.type === 'PHOTO')
    .sort((a, b) => b.views - a.views)
    .slice(0, overview.topPosts.length || 3)
    .map((post) => ({
      id: post.id,
      type: post.type,
      previewUrl: post.thumbnailUrl ?? post.mediaUrl,
      captionEn: post.captionEn,
      views: post.views,
    }));
}

export default async function OverviewPage() {
  const context = await requirePermission('VIEW_OVERVIEW');
  const [{ t, locale }, overview] = await Promise.all([getDictionary(), getOverview()]);
  const o = t.portal.overview;
  const days = overview.daily.map((point) => point.day);
  const top = await topPosts(overview);

  return (
    <>
      <PageHeader title={o.title} subtitle={o.period} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={o.followers}
          value={formatInt(overview.followers)}
          note={format(o.newFollowers, { count: overview.newFollowers })}
        />
        <StatCard
          label={o.profileViews}
          value={formatInt(overview.profileViews)}
          note={`${formatCompact(overview.postViews)} · ${o.postViews}`}
        />
        <StatCard
          label={o.bookings}
          value={formatInt(overview.bookings)}
          note={
            overview.conversionRate === null
              ? undefined
              : format(o.conversion, { rate: formatPercent(overview.conversionRate) })
          }
        />
        <StatCard
          emphasis
          label={o.payout}
          value={`${formatSarDecimal(overview.payout)} ${t.common.sar}`}
          note={
            <>
              {format(o.payoutBreakdown, {
                sales: formatInt(overview.sales),
                commission: formatSarDecimal(overview.commission),
              })}
              <span className="block">
                {formatInt(overview.checkIns)} {o.checkIns}
                {context.permissions.includes('VIEW_PAYOUTS') ? (
                  <>
                    {' · '}
                    <Link href="/portal/payouts" className="font-medium text-mint hover:underline">
                      {o.payoutLink}
                    </Link>
                  </>
                ) : null}
              </span>
            </>
          }
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card className="p-6">
          <DailyChart
            title={o.viewsChart}
            days={days}
            values={overview.daily.map((p) => p.profileViews)}
            locale={locale}
            tableLabel={o.table}
            chartLabel={o.chart}
            dayLabel={o.day}
          />
        </Card>
        <Card className="p-6">
          <DailyChart
            title={o.bookingsChart}
            days={days}
            values={overview.daily.map((p) => p.bookings)}
            locale={locale}
            tableLabel={o.table}
            chartLabel={o.chart}
            dayLabel={o.day}
          />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_2fr]">
        <Card className="p-6">
          <h2 className="text-sm font-semibold">{o.topPosts}</h2>
          {top.length === 0 ? (
            <p className="mt-4 text-sm text-ink-3">{t.portal.posts.empty}</p>
          ) : (
            <ol className="mt-4 grid grid-cols-3 gap-3">
              {top.map((post) => (
                <li key={post.id}>
                  <div className="aspect-[9/16] overflow-hidden rounded-md bg-obsidian">
                    {/* eslint-disable-next-line @next/next/no-img-element -- media is served by the API host */}
                    <img
                      src={mediaUrl(post.previewUrl)}
                      alt={post.captionEn ?? ''}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <p className="num mt-1.5 text-xs text-ink-2">
                    {format(o.views, { count: formatCompact(post.views) })}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Card>
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-6 pt-6">
            <h2 className="text-sm font-semibold">{o.recent}</h2>
            <Link
              href="/portal/bookings"
              className="text-sm font-medium text-brand-text hover:underline"
            >
              {o.seeAll}
            </Link>
          </div>
          {overview.recentBookings.length === 0 ? (
            <p className="px-6 py-8 text-sm text-ink-3">{o.noBookings}</p>
          ) : (
            <div className="mt-3">
              <BookingsTable
                bookings={overview.recentBookings}
                t={t}
                locale={locale}
                showBranch={context.access.branchId === null}
              />
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
