import Link from 'next/link';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';

/** Illustrative (not live) numbers for the portal preview. */
const PREVIEW_SERIES = [38, 42, 40, 51, 47, 55, 62, 58, 66, 71, 69, 78, 84, 80, 92];

function Sparkline({ values }: { readonly values: readonly number[] }) {
  const width = 300;
  const height = 80;
  const max = Math.max(...values);
  const step = width / (values.length - 1);
  const points = values.map(
    (value, index) => `${index * step},${height - (value / max) * (height - 8)}`,
  );
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-20 w-full"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polygon
        points={`0,${height} ${points.join(' ')} ${width},${height}`}
        fill="#3DF2B0"
        opacity="0.12"
      />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke="#3DF2B0"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function PortalPreview({ t }: { readonly t: Dictionary }) {
  const stats = [
    { label: t.preview.views, value: '4,812' },
    { label: t.preview.bookings, value: '38' },
    { label: t.preview.followers, value: '1.2K' },
  ];
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-white/10 bg-obsidian-2 p-6 text-on-dark shadow-[var(--shadow-float)]"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#FF5A36] text-sm font-bold">
            P
          </span>
          <span className="font-semibold">Pulse Fitness</span>
        </div>
        <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-on-dark-2">
          {t.preview.last30}
        </span>
      </div>
      <dl className="mt-6 grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg bg-white/[0.04] p-3">
            <dt className="text-[11px] text-on-dark-2">{stat.label}</dt>
            <dd className="num mt-1 text-xl font-bold">{stat.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 rounded-lg bg-white/[0.03] p-3">
        <Sparkline values={PREVIEW_SERIES} />
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {['#FF5A36', '#3BA7F5', '#C86DD7', '#F2B544'].map((color) => (
          <div
            key={color}
            className="aspect-[9/16] rounded-md"
            style={{ background: `linear-gradient(160deg, #18231F 30%, ${color})` }}
          />
        ))}
      </div>
    </div>
  );
}

export function GymsSection({ t }: { readonly t: Dictionary }) {
  return (
    <section id="gyms" className="scroll-mt-20 bg-obsidian text-on-dark">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 py-24 lg:grid-cols-2 lg:py-32">
        <div>
          <p className="text-sm font-semibold text-mint">{t.gyms.eyebrow}</p>
          <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            {t.gyms.title}
          </h2>
          <p className="mt-4 text-pretty text-lg text-on-dark-2">{t.gyms.subtitle}</p>
          <dl className="mt-10 grid gap-7 sm:grid-cols-2">
            {t.gyms.items.map((item) => (
              <div key={item.title}>
                <dt className="flex items-center gap-2 font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" />
                  {item.title}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-on-dark-2">{item.body}</dd>
              </div>
            ))}
          </dl>
          <Link
            href="/login"
            className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-mint hover:underline"
          >
            {t.gyms.portalCta}
            <span aria-hidden="true" className="rtl:rotate-180">
              →
            </span>
          </Link>
        </div>
        <PortalPreview t={t} />
      </div>
    </section>
  );
}
