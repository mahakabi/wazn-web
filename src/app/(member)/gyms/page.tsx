import Link from 'next/link';
import { getNearby } from '@/features/member/api/member-api';
import { BranchCard } from '@/features/member/components/branch-card';
import { LocateButton } from '@/features/member/components/locate-button';
import { MapSlot } from '@/features/member/components/map-slot';
import { CITIES, cityById } from '@/features/member/lib/cities';
import { sar } from '@/features/member/lib/format';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';

type Params = Partial<
  Record<'city' | 'lat' | 'lng' | 'gender' | 'months' | 'offers' | 'view', string>
>;

const GENDERS = ['WOMEN', 'MEN'] as const;
const MONTHS = ['1', '3', '6', '12'] as const;

function coordinate(value: string | undefined, min: number, max: number): number | null {
  const number = Number(value);
  return value !== undefined && Number.isFinite(number) && number >= min && number <= max
    ? number
    : null;
}

export async function generateMetadata() {
  const { t } = await getDictionary();
  return { title: t.member.explore.title };
}

export default async function ExplorePage({
  searchParams,
}: {
  readonly searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const { t, locale } = await getDictionary();
  const e = t.member.explore;

  const lat = coordinate(params.lat, 16, 33);
  const lng = coordinate(params.lng, 34, 56);
  const near = lat !== null && lng !== null;
  const city = cityById(params.city);
  const center: [number, number] = near ? [lat, lng] : [city.lat, city.lng];
  const gender = GENDERS.find((value) => value === params.gender) ?? null;
  const months = MONTHS.find((value) => value === params.months) ?? null;
  const offers = params.offers === '1';
  const view = params.view === 'list' ? 'list' : 'map';
  const activeFilters = (gender ? 1 : 0) + (months ? 1 : 0) + (offers ? 1 : 0);

  const branches = await getNearby({
    lat: center[0],
    lng: center[1],
    radiusKm: near ? 25 : city.radiusKm,
    gender,
    months,
    hasOffer: offers,
  });

  /** Same filters with one value changed (null removes it). */
  const href = (changes: Params): string => {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...params, ...changes })) {
      if (value) next.set(key, value);
    }
    const query = next.toString();
    return query ? `/gyms?${query}` : '/gyms';
  };
  const chip = (active: boolean) =>
    `shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition ${
      active
        ? 'bg-obsidian text-on-dark'
        : 'border border-line bg-surface text-ink-2 hover:text-ink'
    }`;

  const pins = branches.map((branch) => ({
    id: branch.id,
    gymId: branch.gym.id,
    lat: branch.lat,
    lng: branch.lng,
    label: branch.featuredPlan ? sar(branch.featuredPlan.effectivePrice) : '—',
    title: locale === 'ar' ? branch.gym.nameAr : branch.gym.nameEn,
    bookable: branch.bookable,
    offer: branch.hasOffer,
  }));

  const filters = (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-raised [&::-webkit-details-marker]:hidden">
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
        </svg>
        {e.filters}
        {activeFilters > 0 ? (
          <span className="num flex h-5 min-w-5 items-center justify-center rounded-full bg-obsidian px-1.5 text-xs text-on-dark">
            {activeFilters}
          </span>
        ) : null}
      </summary>
      <div className="absolute start-0 top-full z-[1050] mt-2 w-[min(92vw,26rem)] rounded-2xl border border-line bg-surface p-5 shadow-xl">
        <p className="text-sm font-semibold">{e.city}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {CITIES.map((item) => (
            <Link
              key={item.id}
              href={href({ city: item.id, lat: undefined, lng: undefined })}
              className={chip(!near && item.id === city.id)}
            >
              {locale === 'ar' ? item.ar : item.en}
            </Link>
          ))}
        </div>
        <p className="mt-5 text-sm font-semibold">{e.forWho}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link href={href({ gender: undefined })} className={chip(gender === null)}>
            {e.all}
          </Link>
          <Link href={href({ gender: 'WOMEN' })} className={chip(gender === 'WOMEN')}>
            {e.women}
          </Link>
          <Link href={href({ gender: 'MEN' })} className={chip(gender === 'MEN')}>
            {e.men}
          </Link>
        </div>
        <p className="mt-5 text-sm font-semibold">{e.length}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link href={href({ months: undefined })} className={chip(months === null)}>
            {e.anyLength}
          </Link>
          {MONTHS.map((value) => (
            <Link key={value} href={href({ months: value })} className={chip(months === value)}>
              {(t.portal.months as Record<string, string>)[value]}
            </Link>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          <Link href={href({ offers: offers ? undefined : '1' })} className={chip(offers)}>
            {e.offersOnly}
          </Link>
          {activeFilters > 0 ? (
            <Link
              href={href({ gender: undefined, months: undefined, offers: undefined })}
              className="text-sm font-medium text-brand-text hover:underline"
            >
              {e.clear}
            </Link>
          ) : null}
        </div>
      </div>
    </details>
  );

  const toggle = (
    <div className="flex rounded-full border border-line bg-surface p-1 shadow-sm" role="group">
      <Link
        href={href({ view: undefined })}
        aria-current={view === 'map' ? 'page' : undefined}
        className={`rounded-full px-4 py-1.5 text-sm font-semibold ${view === 'map' ? 'bg-obsidian text-on-dark' : 'text-ink-2 hover:text-ink'}`}
      >
        {e.map}
      </Link>
      <Link
        href={href({ view: 'list' })}
        aria-current={view === 'list' ? 'page' : undefined}
        className={`rounded-full px-4 py-1.5 text-sm font-semibold ${view === 'list' ? 'bg-obsidian text-on-dark' : 'text-ink-2 hover:text-ink'}`}
      >
        {e.list}
      </Link>
    </div>
  );

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2">
      {filters}
      <LocateButton label={e.useLocation} busyLabel={e.locating} deniedLabel={e.locationDenied} />
      <span className="num rounded-full bg-surface/90 px-3 py-2 text-sm text-ink-2 shadow-sm">
        {format(e.results, { count: branches.length })}
      </span>
    </div>
  );

  if (view === 'map') {
    return (
      <main className="relative h-[calc(100dvh-4rem)] w-full">
        <h1 className="sr-only">{e.title}</h1>
        <div className="map-zoom-bottom absolute inset-0">
          <MapSlot center={center} zoom={near ? 13 : 11} pins={pins} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[1000] p-3 sm:p-4">
          <div className="pointer-events-auto">{toolbar}</div>
        </div>
        <div className="absolute inset-x-0 bottom-8 z-[1000] flex flex-col items-center gap-3 px-4">
          {branches.length === 0 ? (
            <p className="max-w-md rounded-xl bg-surface p-4 text-center text-sm text-ink-2 shadow-lg">
              {e.empty}
            </p>
          ) : null}
          {toggle}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
      <h1 className="text-2xl font-bold sm:text-3xl">{e.title}</h1>
      <p className="mt-1 text-ink-2">{e.subtitle}</p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {toolbar}
        {toggle}
      </div>
      <section aria-label={e.list} className="mt-5">
        {branches.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line bg-surface p-6 text-sm text-ink-2">
            {e.empty}
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {branches.map((branch) => (
              <li key={branch.id}>
                <BranchCard branch={branch} t={t} locale={locale} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
