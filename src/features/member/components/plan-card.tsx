import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { format, type Locale } from '@/lib/i18n/locale';
import { type PlanView } from '../api/member-types';
import { sar, shortDate } from '../lib/format';

/** "argaam.com" from a source link, for a short credit line. */
export function siteName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** A plan with everything it really costs, and a Book button when the gym is a partner. */
export function PlanCard({
  plan,
  branchId,
  bookable,
  t,
  locale,
}: {
  readonly plan: PlanView;
  readonly branchId: string;
  readonly bookable: boolean;
  readonly t: Dictionary;
  readonly locale: Locale;
}) {
  const g = t.member.gym;
  const details = !plan.termsKnown
    ? []
    : [
        plan.joiningFee > 0 ? format(g.joiningFee, { fee: sar(plan.joiningFee) }) : g.noJoiningFee,
        format(g.renewal, { price: sar(plan.renewalPrice) }),
        plan.freezeDays > 0 ? format(g.freeze, { days: plan.freezeDays }) : null,
        plan.refundDays > 0 ? format(g.refund, { days: plan.refundDays }) : null,
      ].filter((line): line is string => line !== null);

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="whitespace-nowrap text-lg font-semibold">{monthsLabel(t, plan.months)}</h3>
        {plan.offer ? (
          <span
            className="max-w-[60%] truncate whitespace-nowrap rounded-full bg-obsidian px-2.5 py-1 text-xs font-semibold text-on-dark"
            title={plan.offer.title}
          >
            {plan.offer.title}
          </span>
        ) : null}
      </div>
      <p className="num">
        <span className="text-3xl font-bold">{sar(plan.effectivePrice)}</span>{' '}
        <span className="text-ink-2">{t.common.sar}</span>
        {plan.offer ? (
          <span className="ms-2 text-sm text-ink-3 line-through">
            {format(g.was, { price: sar(plan.offer.wasPrice) })}
          </span>
        ) : null}
      </p>
      {plan.offer ? (
        <p className="text-sm text-brand-text">
          {format(g.offerEnds, { date: shortDate(plan.offer.endsAt, locale) })}
        </p>
      ) : null}
      {plan.termsKnown ? (
        <ul className="flex flex-col gap-1 text-sm text-ink-2">
          {details.map((line) => (
            <li key={line}>{line}</li>
          ))}
          <li className="num font-medium text-ink">
            {format(g.yearCost, { price: sar(plan.twelveMonthCost) })}
          </li>
        </ul>
      ) : (
        <p className="text-sm text-ink-2">{g.termsUnknown}</p>
      )}
      <p className={`text-xs ${plan.isPriceStale ? 'font-medium text-warning' : 'text-ink-3'}`}>
        {plan.sourceUrl ? (
          <>
            <a
              href={plan.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-dotted underline-offset-2 hover:text-ink"
            >
              {format(g.source, { site: siteName(plan.sourceUrl) })}
            </a>
            {' · '}
            {format(g.checkedOn, { date: shortDate(plan.verifiedAt, locale) })}
            {plan.isPriceStale ? ` · ${g.stale}` : ''}
          </>
        ) : plan.isPriceStale ? (
          g.stale
        ) : plan.verifiedDaysAgo === 0 ? (
          g.verifiedToday
        ) : (
          format(g.verified, { days: plan.verifiedDaysAgo })
        )}
      </p>
      {bookable ? (
        <Link
          href={`/book/${plan.id}?branch=${branchId}`}
          className={buttonClass('primary', 'md', 'mt-auto w-full')}
        >
          {g.book}
        </Link>
      ) : null}
    </article>
  );
}
