import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { type StatementTotals } from '../../api/portal-types';
import { formatInt, formatSarDecimal } from '../../lib/format';

/** Sales − commission = payout, laid out as a sum so the math is obvious. */
export function StatementBreakdown({
  totals,
  t,
}: {
  readonly totals: StatementTotals;
  readonly t: Dictionary;
}) {
  const p = t.portal.payouts;
  const row = 'flex items-baseline justify-between gap-4 py-2.5';
  return (
    <dl className="num divide-y divide-line text-sm">
      <div className={row}>
        <dt className="text-ink-2">{p.bookings}</dt>
        <dd className="whitespace-nowrap font-medium">{formatInt(totals.bookingCount)}</dd>
      </div>
      <div className={row}>
        <dt className="text-ink-2">
          {p.sales}
          <span className="block text-xs text-ink-3">{p.salesHint}</span>
        </dt>
        <dd className="whitespace-nowrap font-medium">
          {formatSarDecimal(totals.sales)} {t.common.sar}
        </dd>
      </div>
      <div className={row}>
        <dt className="text-ink-2">− {p.commission}</dt>
        <dd className="whitespace-nowrap font-medium text-danger">
          <span dir="ltr">−{formatSarDecimal(totals.commission)}</span> {t.common.sar}
        </dd>
      </div>
      <div className={`${row} !py-3.5`}>
        <dt className="font-semibold">= {p.payout}</dt>
        <dd className="whitespace-nowrap text-xl font-bold">
          {formatSarDecimal(totals.payout)} {t.common.sar}
        </dd>
      </div>
    </dl>
  );
}
