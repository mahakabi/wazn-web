import { ActionButton } from '@/components/ui/action-button';
import { Card } from '@/components/ui/card';
import { Table, Td, Th } from '@/components/ui/table';
import { verifyPlan } from '@/features/admin/api/admin-actions';
import { getStalePlans } from '@/features/admin/api/admin-api';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate, formatInt } from '@/features/portal/lib/format';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';

export default async function PricesPage() {
  const [{ t, locale }, plans] = await Promise.all([getDictionary(), getStalePlans()]);
  const p = t.admin.prices;
  const errors = t.errors as Readonly<Record<string, string>>;
  return (
    <>
      <PageHeader title={p.title} subtitle={p.subtitle} />
      <Card className="overflow-hidden">
        {plans.length === 0 ? (
          <p className="px-6 py-10 text-sm text-ink-3">{p.empty}</p>
        ) : (
          <Table
            head={
              <>
                <Th>{p.gym}</Th>
                <Th>{p.branch}</Th>
                <Th>{p.plan}</Th>
                <Th end>{p.price}</Th>
                <Th>{p.verified}</Th>
                <Th />
              </>
            }
          >
            {plans.map((plan) => (
              <tr key={plan.planId}>
                <Td className="font-medium">{plan.gymNameEn}</Td>
                <Td>
                  {plan.branchDistrict} <span className="text-ink-3">· {plan.city}</span>
                </Td>
                <Td>{monthsLabel(t, plan.months)}</Td>
                <Td end>
                  {formatInt(plan.price)} <span className="text-ink-3">{t.common.sar}</span>
                </Td>
                <Td className="text-ink-2">
                  {formatDate(plan.verifiedAt, locale)}{' '}
                  <span className="text-warning">
                    ({format(p.daysOld, { days: plan.daysOld })})
                  </span>
                </Td>
                <Td className="text-end">
                  <ActionButton
                    action={verifyPlan.bind(null, plan.planId)}
                    label={p.verify}
                    errors={errors}
                  />
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
