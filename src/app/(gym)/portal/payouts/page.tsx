import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Table, Td, Th } from '@/components/ui/table';
import { getPayouts } from '@/features/portal/api/portal-api';
import { StatementBreakdown } from '@/features/portal/components/business/statement-card';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate, formatInt, formatSarDecimal } from '@/features/portal/lib/format';
import { INVOICE_TONE, periodLabel } from '@/features/portal/lib/payouts';
import { requirePermission } from '@/features/portal/lib/portal-session';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';

export default async function PayoutsPage() {
  await requirePermission('VIEW_PAYOUTS');
  const [{ t, locale }, payouts] = await Promise.all([getDictionary(), getPayouts()]);
  const p = t.portal.payouts;

  return (
    <>
      <PageHeader title={p.title} subtitle={p.subtitle} />
      <div className="grid gap-8 2xl:grid-cols-[380px_1fr]">
        <Card className="h-fit p-6">
          <h2 className="font-semibold">
            {format(p.current, { period: periodLabel(payouts.current.period, locale) })}
          </h2>
          <p className="mt-1 text-sm text-ink-2">
            {format(p.currentHint, { date: formatDate(payouts.current.dueAt, locale) })}
          </p>
          <div className="mt-4">
            <StatementBreakdown totals={payouts.current} t={t} />
          </div>
        </Card>

        <Card className="overflow-hidden">
          <h2 className="px-6 pt-6 font-semibold">{p.statements}</h2>
          {payouts.invoices.length === 0 ? (
            <p className="px-6 py-8 text-sm text-ink-3">{p.empty}</p>
          ) : (
            <div className="mt-3">
              <Table
                head={
                  <>
                    <Th>{p.period}</Th>
                    <Th end>{p.bookings}</Th>
                    <Th end>{p.sales}</Th>
                    <Th end>{p.commission}</Th>
                    <Th end>{p.payout}</Th>
                    <Th>{p.status}</Th>
                    <Th />
                  </>
                }
              >
                {payouts.invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <Td className="font-medium">{periodLabel(invoice.period, locale)}</Td>
                    <Td end>{formatInt(invoice.bookingCount)}</Td>
                    <Td end>{formatSarDecimal(invoice.sales)}</Td>
                    <Td end className="text-ink-2">
                      <span dir="ltr">−{formatSarDecimal(invoice.commission)}</span>
                    </Td>
                    <Td end className="font-semibold">
                      {formatSarDecimal(invoice.payout)} {t.common.sar}
                    </Td>
                    <Td>
                      <Chip tone={INVOICE_TONE[invoice.status]}>{p.statuses[invoice.status]}</Chip>
                      <span className="mt-1 block text-xs text-ink-3">
                        {invoice.paidAt
                          ? formatDate(invoice.paidAt, locale)
                          : `${p.dueAt} ${formatDate(invoice.dueAt, locale)}`}
                      </span>
                    </Td>
                    <Td className="text-end">
                      <Link
                        href={`/portal/payouts/${invoice.id}`}
                        className="text-sm font-medium text-brand-text hover:underline"
                      >
                        {p.view}
                      </Link>
                    </Td>
                  </tr>
                ))}
              </Table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
