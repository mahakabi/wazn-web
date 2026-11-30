import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { CsvButton } from '@/components/ui/csv-button';
import { Table, Td, Th } from '@/components/ui/table';
import { getInvoice } from '@/features/portal/api/portal-api';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { StatementBreakdown } from '@/features/portal/components/business/statement-card';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate, formatInt, formatSarDecimal } from '@/features/portal/lib/format';
import { INVOICE_TONE, periodLabel } from '@/features/portal/lib/payouts';
import { requirePermission } from '@/features/portal/lib/portal-session';
import { ApiError } from '@/lib/api/api-error';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';

export default async function InvoicePage({
  params,
}: {
  readonly params: Promise<{ invoiceId: string }>;
}) {
  await requirePermission('VIEW_PAYOUTS');
  const { invoiceId } = await params;
  const { t, locale } = await getDictionary();
  const invoice = await getInvoice(invoiceId).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const p = t.portal.payouts;

  return (
    <>
      <Link href="/portal/payouts" className="mb-4 inline-block text-sm text-ink-2 hover:text-ink">
        ← {p.back}
      </Link>
      <PageHeader
        title={format(p.statement, { period: periodLabel(invoice.period, locale) })}
        actions={
          <CsvButton
            label={p.exportCsv}
            filename={`wazn-statement-${invoice.period}.csv`}
            header={[
              'code',
              'branch',
              'plan_months',
              'checked_in_at',
              'paid_sar',
              'coupon_sar',
              'commission_sar',
            ]}
            rows={invoice.lines.map((line) => [
              line.code,
              line.branchDistrict,
              line.planMonths,
              line.confirmedAt,
              line.paid,
              line.discount,
              line.commission,
            ])}
          />
        }
      />
      <div className="grid gap-8 2xl:grid-cols-[380px_1fr]">
        <Card className="h-fit p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Chip tone={INVOICE_TONE[invoice.status]}>{p.statuses[invoice.status]}</Chip>
            <span className="text-xs text-ink-3">
              {invoice.paidAt
                ? `${p.paidAt} ${formatDate(invoice.paidAt, locale)}`
                : `${p.dueAt} ${formatDate(invoice.dueAt, locale)}`}
            </span>
          </div>
          {invoice.paymentRef ? (
            <p className="mb-2 text-xs text-ink-3">
              {p.reference}:{' '}
              <span className="num font-medium text-ink" dir="ltr">
                {invoice.paymentRef}
              </span>
            </p>
          ) : null}
          <StatementBreakdown totals={invoice} t={t} />
        </Card>
        <Card className="overflow-hidden">
          <h2 className="px-6 pt-6 font-semibold">{p.lines}</h2>
          <div className="mt-3">
            <Table
              head={
                <>
                  <Th>{p.code}</Th>
                  <Th>{p.branch}</Th>
                  <Th>{p.plan}</Th>
                  <Th>{p.checkedIn}</Th>
                  <Th end>{p.paid}</Th>
                  <Th end>{p.coupon}</Th>
                  <Th end>{p.lineCommission}</Th>
                </>
              }
            >
              {invoice.lines.map((line) => (
                <tr key={line.bookingId}>
                  <Td className="num font-semibold tracking-wider" dir="ltr">
                    {line.code}
                  </Td>
                  <Td>{line.branchDistrict}</Td>
                  <Td>{monthsLabel(t, line.planMonths)}</Td>
                  <Td className="text-ink-2">{formatDate(line.confirmedAt, locale, true)}</Td>
                  <Td end>{formatInt(line.paid)}</Td>
                  <Td end className="text-ink-3">
                    <span dir="ltr">
                      {line.discount > 0 ? `−${formatInt(line.discount)}` : '—'}
                    </span>
                  </Td>
                  <Td end>{formatSarDecimal(line.commission)}</Td>
                </tr>
              ))}
            </Table>
          </div>
        </Card>
      </div>
    </>
  );
}
