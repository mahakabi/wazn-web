import { ActionButton } from '@/components/ui/action-button';
import { ActionForm } from '@/components/ui/action-form';
import { Card } from '@/components/ui/card';
import { Chip, type ChipTone } from '@/components/ui/chip';
import { Field, Input, Select } from '@/components/ui/field';
import { Table, Td, Th } from '@/components/ui/table';
import {
  createCoupon,
  deleteCoupon,
  setCouponActive,
} from '@/features/portal/api/business-actions';
import { getCoupons } from '@/features/portal/api/portal-api';
import { type CouponStatus, type PortalCoupon } from '@/features/portal/api/portal-types';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate, formatInt } from '@/features/portal/lib/format';
import { requirePermission } from '@/features/portal/lib/portal-session';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { riyadhInputIn } from '@/lib/riyadh-input';

const TONE: Record<CouponStatus, ChipTone> = {
  ACTIVE: 'mint',
  SCHEDULED: 'neutral',
  EXPIRED: 'muted',
  EXHAUSTED: 'muted',
  PAUSED: 'warning',
};

export default async function CouponsPage() {
  await requirePermission('MANAGE_COUPONS');
  const [{ t, locale }, coupons] = await Promise.all([getDictionary(), getCoupons()]);
  const c = t.portal.coupons;
  const errors = t.errors as Readonly<Record<string, string>>;
  const discount = (coupon: PortalCoupon) =>
    coupon.kind === 'PERCENT' ? `${coupon.value}%` : `${formatInt(coupon.value)} ${t.common.sar}`;

  return (
    <>
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <div className="grid gap-8 xl:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden">
          {coupons.length === 0 ? (
            <p className="px-6 py-10 text-sm text-ink-3">{c.empty}</p>
          ) : (
            <Table
              minWidth={860}
              head={
                <>
                  <Th>{c.code}</Th>
                  <Th>{c.discount}</Th>
                  <Th end>{c.uses}</Th>
                  <Th end>{c.given}</Th>
                  <Th>{c.window}</Th>
                  <Th>{c.status}</Th>
                  <Th />
                </>
              }
            >
              {coupons.map((coupon) => (
                <tr key={coupon.id}>
                  <Td className="num font-semibold tracking-wider" dir="ltr">
                    {coupon.code}
                  </Td>
                  <Td className="num">{discount(coupon)}</Td>
                  <Td end>
                    {formatInt(coupon.redemptions)}
                    <span className="text-ink-3">
                      {' / '}
                      {coupon.maxRedemptions === null
                        ? c.unlimited
                        : formatInt(coupon.maxRedemptions)}
                    </span>
                  </Td>
                  <Td end>
                    {formatInt(coupon.discountGiven)}{' '}
                    <span className="text-ink-3">{t.common.sar}</span>
                  </Td>
                  <Td className="text-ink-2">
                    {formatDate(coupon.startsAt, locale)} → {formatDate(coupon.endsAt, locale)}
                  </Td>
                  <Td>
                    <Chip tone={TONE[coupon.status]}>{c.statuses[coupon.status]}</Chip>
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-2">
                      {coupon.status === 'EXPIRED' ? null : (
                        <ActionButton
                          action={setCouponActive.bind(null, coupon.id, !coupon.active)}
                          label={coupon.active ? c.pause : c.resume}
                          errors={errors}
                        />
                      )}
                      <ActionButton
                        action={deleteCoupon.bind(null, coupon.id)}
                        label={c.remove}
                        confirm={c.confirmDelete}
                        variant="danger"
                        errors={errors}
                      />
                    </div>
                  </Td>
                </tr>
              ))}
            </Table>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold">{c.new}</h2>
          <ActionForm
            action={createCoupon}
            submitLabel={c.create}
            pendingLabel={t.common.loading}
            successMessage={c.created}
            errors={errors}
            resetOnSuccess
            className="mt-5"
          >
            <Field label={c.code} htmlFor="coupon-code" hint={c.codeHint}>
              <Input
                id="coupon-code"
                name="code"
                required
                minLength={3}
                maxLength={20}
                pattern="[A-Za-z0-9]{3,20}"
                className="num uppercase tracking-wider"
                dir="ltr"
                autoComplete="off"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={c.kind} htmlFor="coupon-kind">
                <Select id="coupon-kind" name="kind" defaultValue="PERCENT">
                  <option value="PERCENT">{c.percent}</option>
                  <option value="AMOUNT">{c.amount}</option>
                </Select>
              </Field>
              <Field label={c.value} htmlFor="coupon-value">
                <Input id="coupon-value" name="value" type="number" min={1} required dir="ltr" />
              </Field>
            </div>
            <p className="-mt-2 text-xs text-ink-3">{c.valueHint}</p>
            <Field label={c.limit} htmlFor="coupon-limit" hint={c.limitHint}>
              <Input id="coupon-limit" name="maxRedemptions" type="number" min={1} dir="ltr" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={c.startsAt} htmlFor="coupon-start">
                <Input
                  id="coupon-start"
                  name="startsAt"
                  type="datetime-local"
                  defaultValue={riyadhInputIn(0)}
                  required
                  dir="ltr"
                />
              </Field>
              <Field label={c.endsAt} htmlFor="coupon-end">
                <Input
                  id="coupon-end"
                  name="endsAt"
                  type="datetime-local"
                  defaultValue={riyadhInputIn(30)}
                  required
                  dir="ltr"
                />
              </Field>
            </div>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
