import { ActionForm } from '@/components/ui/action-form';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Field, Input } from '@/components/ui/field';
import { Table, Td, Th } from '@/components/ui/table';
import { markInvoicePaid, runInvoices } from '@/features/admin/api/admin-actions';
import { getAdminInvoices } from '@/features/admin/api/admin-api';
import { FilterTabs } from '@/features/admin/components/filter-tabs';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate, formatInt, formatSarDecimal } from '@/features/portal/lib/format';
import { INVOICE_TONE, periodLabel } from '@/features/portal/lib/payouts';
import { getDictionary } from '@/lib/i18n/get-dictionary';

const RIYADH_OFFSET_MS = 3 * 60 * 60 * 1000;

function recentPeriods(count: number): string[] {
  const now = new Date(Date.now() + RIYADH_OFFSET_MS);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1));
    return date.toISOString().slice(0, 7);
  });
}

export default async function AdminPayoutsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ period?: string }>;
}) {
  const periods = recentPeriods(6);
  const { period: raw } = await searchParams;
  const period = periods.find((value) => value === raw) ?? null;
  const [{ t, locale }, invoices] = await Promise.all([getDictionary(), getAdminInvoices(period)]);
  const p = t.admin.payouts;
  const labels = t.portal.payouts;
  const errors = t.errors as Readonly<Record<string, string>>;

  return (
    <>
      <PageHeader title={p.title} subtitle={p.subtitle} />
      <Card className="mb-6 p-6">
        <h2 className="font-semibold">{p.run}</h2>
        <p className="mt-1 text-sm text-ink-2">{p.runHint}</p>
        <ActionForm
          action={runInvoices}
          submitLabel={p.runButton}
          successMessage={p.ran}
          errors={errors}
          className="mt-4 max-w-xs"
          submitVariant="dark"
        >
          <Field label={p.period} htmlFor="run-period">
            <select
              id="run-period"
              name="period"
              defaultValue={periods[1]}
              className="h-11 w-full rounded-md border border-line bg-surface px-3.5"
            >
              {periods.map((value) => (
                <option key={value} value={value}>
                  {periodLabel(value, locale)}
                </option>
              ))}
            </select>
          </Field>
        </ActionForm>
      </Card>

      <FilterTabs
        active={period ?? 'ALL'}
        items={[
          { value: 'ALL', label: p.allMonths, href: '/admin/payouts' },
          ...periods.map((value) => ({
            value,
            label: periodLabel(value, locale),
            href: `/admin/payouts?period=${value}`,
          })),
        ]}
      />
      <Card className="overflow-hidden">
        {invoices.length === 0 ? (
          <p className="px-6 py-10 text-sm text-ink-3">{p.empty}</p>
        ) : (
          <Table
            minWidth={1000}
            head={
              <>
                <Th>{p.gym}</Th>
                <Th>{labels.period}</Th>
                <Th end>{labels.bookings}</Th>
                <Th end>{labels.sales}</Th>
                <Th end>{labels.commission}</Th>
                <Th end>{p.payoutToGym}</Th>
                <Th>{labels.status}</Th>
              </>
            }
          >
            {invoices.map((invoice) => (
              <tr key={invoice.id}>
                <Td className="font-medium">{invoice.gymNameEn}</Td>
                <Td>{periodLabel(invoice.period, locale)}</Td>
                <Td end>{formatInt(invoice.bookingCount)}</Td>
                <Td end>{formatSarDecimal(invoice.sales)}</Td>
                <Td end className="text-ink-2">
                  {formatSarDecimal(invoice.commission)}
                </Td>
                <Td end className="font-semibold">
                  {formatSarDecimal(invoice.payout)} {t.common.sar}
                </Td>
                <Td>
                  {invoice.status === 'PAID' ? (
                    <span className="flex flex-col items-start gap-1">
                      <Chip tone={INVOICE_TONE.PAID}>{labels.statuses.PAID}</Chip>
                      <span className="num text-xs text-ink-3" dir="ltr">
                        {invoice.paymentRef} ·{' '}
                        {invoice.paidAt ? formatDate(invoice.paidAt, locale) : ''}
                      </span>
                    </span>
                  ) : (
                    <div className="flex flex-col items-start gap-2">
                      <Chip tone={INVOICE_TONE[invoice.status]}>
                        {labels.statuses[invoice.status]} · {formatDate(invoice.dueAt, locale)}
                      </Chip>
                      <ActionForm
                        action={markInvoicePaid.bind(null, invoice.id)}
                        submitLabel={p.markPaid}
                        errors={errors}
                        submitVariant="secondary"
                        className="!gap-2"
                      >
                        <Input
                          name="reference"
                          placeholder={p.reference}
                          aria-label={p.reference}
                          required
                          minLength={3}
                          className="!h-9 text-sm"
                          dir="ltr"
                        />
                      </ActionForm>
                    </div>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
