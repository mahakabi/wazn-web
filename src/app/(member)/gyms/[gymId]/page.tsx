import Link from 'next/link';
import { Avatar, avatarColor, tint } from '@/components/ui/avatar';
import { notFound } from 'next/navigation';
import { getBranch, getGym, getGymPhotos, getGymPosts } from '@/features/member/api/member-api';
import { REELS_ENABLED, visiblePosts } from '@/lib/features';
import { PlanCard } from '@/features/member/components/plan-card';
import { PostTile } from '@/features/member/components/post-tile';
import { ViewBeacon } from '@/features/member/components/view-beacon';
import { gymName } from '@/features/member/lib/format';
import { ApiError } from '@/lib/api/api-error';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';
import { mediaUrl } from '@/lib/media-url';

async function orNotFound<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ gymId: string }>;
}) {
  const { gymId } = await params;
  const { locale } = await getDictionary();
  const gym = await getGym(gymId).catch(() => null);
  return { title: gym ? gymName(gym, locale) : 'Wazn' };
}

export default async function GymPage({
  params,
  searchParams,
}: {
  readonly params: Promise<{ gymId: string }>;
  readonly searchParams: Promise<{ branch?: string }>;
}) {
  const [{ gymId }, { branch: requested }] = await Promise.all([params, searchParams]);
  const { t, locale } = await getDictionary();
  const g = t.member.gym;
  const gym = await orNotFound(getGym(gymId));
  const branchId = gym.branches.find((b) => b.id === requested)?.id ?? gym.branches[0]?.id;
  const [branch, posts, photos] = await Promise.all([
    branchId ? getBranch(branchId) : Promise.resolve(null),
    getGymPosts(gymId).then(visiblePosts),
    getGymPhotos(gymId, branchId ?? null),
  ]);
  const address = gym.branches.find((item) => item.id === branchId)?.address ?? null;
  const name = gymName(gym, locale);
  const bio = locale === 'ar' ? (gym.bioAr ?? gym.bioEn) : (gym.bioEn ?? gym.bioAr);
  // The gym's own cover first; then its first real Google Maps photo; else a see-through
  // wash of the gym's colour, the same colour as its avatar.
  const cover = mediaUrl(gym.coverUrl) ?? photos[0]?.url ?? null;
  const logo = mediaUrl(gym.logoUrl);
  const brand = gym.brandColor ?? avatarColor(gym.id);

  return (
    <main className="pb-16">
      <ViewBeacon gymId={gym.id} />
      <div
        className="h-40 w-full bg-cover bg-center sm:h-56"
        style={
          cover
            ? { backgroundImage: `url(${cover})` }
            : {
                backgroundColor: tint(brand, 0.1),
                backgroundImage: `linear-gradient(135deg, ${tint(brand, 0.28)}, ${tint(brand, 0.04)})`,
              }
        }
        role="img"
        aria-label=""
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative z-10 -mt-10 flex items-start gap-4">
          <Avatar
            name={name}
            seed={gym.id}
            src={logo}
            color={brand}
            className="h-24 w-24 shrink-0 border-4 border-canvas text-3xl"
          />
          <div className="min-w-0 pt-12">
            <h1 className="text-2xl font-bold sm:text-3xl">{name}</h1>
            <p className="num text-sm text-ink-2">
              {format(g.followers, { count: gym.followerCount })} ·{' '}
              {format(g.posts, { count: REELS_ENABLED ? gym.postCount : posts.length })}
              {gym.instagram ? (
                <>
                  {' · '}
                  <a
                    className="text-brand-text hover:underline"
                    href={`https://instagram.com/${gym.instagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {g.instagram}
                  </a>
                </>
              ) : null}
              {gym.website ? (
                <>
                  {' · '}
                  <a
                    className="text-brand-text hover:underline"
                    href={gym.website}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {g.website}
                  </a>
                </>
              ) : null}
            </p>
          </div>
        </div>
        {bio ? <p className="mt-4 max-w-3xl text-ink-2">{bio}</p> : null}
        {address ? <p className="mt-1 text-sm text-ink-3">{address}</p> : null}

        {gym.branches.length > 1 ? (
          <nav className="mt-6 flex flex-wrap gap-2" aria-label={g.branch}>
            {gym.branches.map((item) => (
              <Link
                key={item.id}
                href={`/gyms/${gym.id}?branch=${item.id}`}
                scroll={false}
                aria-current={item.id === branchId ? 'page' : undefined}
                className={`rounded-full px-3.5 py-2 text-sm font-medium ${
                  item.id === branchId
                    ? 'bg-obsidian text-on-dark'
                    : 'border border-line bg-surface text-ink-2 hover:text-ink'
                }`}
              >
                {item.district} · {g.genders[item.gender]}
              </Link>
            ))}
          </nav>
        ) : null}

        {branch ? (
          <section className="mt-6" aria-labelledby="plans">
            <h2 id="plans" className="text-lg font-semibold">
              {g.plans} · {branch.district}, {branch.city}
            </h2>
            {!branch.bookable ? (
              <p className="mt-2 rounded-lg bg-raised px-4 py-3 text-sm text-ink-2">
                {g.notBookable}
              </p>
            ) : null}
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[...branch.plans]
                .sort((a, b) => a.months - b.months)
                .map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    branchId={branch.id}
                    bookable={branch.bookable}
                    t={t}
                    locale={locale}
                  />
                ))}
            </div>
          </section>
        ) : null}

        {photos.length > 0 ? (
          <section className="mt-10" aria-labelledby="photos">
            <h2 id="photos" className="text-lg font-semibold">
              {g.photos}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {photos.map((photo) => (
                <figure key={photo.url} className="flex flex-col gap-1">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Google Maps photo URL */}
                  <img
                    src={photo.url}
                    alt=""
                    className="aspect-square w-full rounded-lg object-cover"
                    loading="lazy"
                  />
                  <figcaption className="truncate text-[11px] text-ink-3">
                    {photo.attributionUrl ? (
                      <a
                        href={photo.attributionUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:underline"
                      >
                        {format(g.photoBy, { name: photo.attribution })}
                      </a>
                    ) : (
                      format(g.photoBy, { name: photo.attribution })
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-10" aria-labelledby="reels">
          <h2 id="reels" className="text-lg font-semibold">
            {g.reels}
          </h2>
          {posts.length === 0 ? (
            <p className="mt-2 text-sm text-ink-2">{g.noPosts}</p>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {posts.map((post) => (
                <PostTile
                  key={post.id}
                  gymId={gym.id}
                  post={post}
                  closeLabel={g.closePost}
                  ctaLabel={g.postCta}
                  caption={(locale === 'ar' ? post.captionAr : post.captionEn) ?? ''}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
