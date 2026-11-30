import Link from 'next/link';
import { avatarColor, tint } from '@/components/ui/avatar';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { format, type Locale } from '@/lib/i18n/locale';
import { mediaUrl } from '@/lib/media-url';
import { type BranchSummary } from '../api/member-types';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { gymName, km, sar } from '../lib/format';

/** One row of the explore list: photo, gym, district, featured price. */
export function BranchCard({
  branch,
  t,
  locale,
}: {
  readonly branch: BranchSummary;
  readonly t: Dictionary;
  readonly locale: Locale;
}) {
  const e = t.member.explore;
  const plan = branch.featuredPlan;
  // The gym's own photo first; then a real one from Google Maps; else the same see-through
  // colour wash and letter the gym page shows.
  const color = branch.gym.brandColor ?? avatarColor(branch.gym.id);
  const name = gymName(branch.gym, locale);
  const photo =
    mediaUrl(branch.photo) ?? (branch.placeLinked ? `/gym-cover/${branch.gym.id}` : null);
  return (
    <Link
      href={`/gyms/${branch.gym.id}?branch=${branch.id}`}
      className="flex gap-4 rounded-xl border border-line bg-surface p-3 transition hover:border-ink-3"
    >
      <div
        className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg text-3xl font-bold"
        style={{
          color,
          backgroundImage: `linear-gradient(135deg, ${tint(color, 0.28)}, ${tint(color, 0.06)})`,
        }}
        aria-hidden="true"
      >
        {name.trim().charAt(0).toUpperCase()}
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- gym media is served through /media
          <img
            src={photo}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{name}</p>
        <p className="truncate text-sm text-ink-2">
          {branch.district} · {t.member.gym.genders[branch.gender]}
          {branch.distanceMeters !== null
            ? ` · ${format(e.km, { km: km(branch.distanceMeters) })}`
            : ''}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          {plan ? (
            <span className="num font-semibold">
              {format(e.featured, {
                months: monthsLabel(t, plan.months),
                price: sar(plan.effectivePrice),
              })}
            </span>
          ) : null}
          {plan?.offer ? (
            <span className="rounded-full bg-obsidian px-2 py-0.5 text-xs font-semibold text-on-dark">
              {e.offer}
            </span>
          ) : null}
          {!branch.bookable ? (
            <span className="rounded-full bg-raised px-2 py-0.5 text-xs text-ink-2">
              {e.listedOnly}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
