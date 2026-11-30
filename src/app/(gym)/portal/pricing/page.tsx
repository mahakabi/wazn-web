import { ActionButton } from '@/components/ui/action-button';
import { ActionForm } from '@/components/ui/action-form';
import { Card } from '@/components/ui/card';
import { Chip, type ChipTone } from '@/components/ui/chip';
import { Field, Input, Select } from '@/components/ui/field';
import {
  addPlan,
  savePlan,
  submitOffer,
  withdrawOffer,
} from '@/features/portal/api/business-actions';
import { getPricing } from '@/features/portal/api/portal-api';
import { type OfferStatus } from '@/features/portal/api/portal-types';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { PlanEditor } from '@/features/portal/components/business/plan-editor';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate, formatInt } from '@/features/portal/lib/format';
import { requirePermission } from '@/features/portal/lib/portal-session';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';
import { riyadhInputIn } from '@/lib/riyadh-input';

const OFFER_TONE: Record<OfferStatus, ChipTone> = {
  PENDING_REVIEW: 'warning',
  SCHEDULED: 'neutral',
  LIVE: 'mint',
  ENDED: 'muted',
  REJECTED: 'danger',
};

const MONTHS = [1, 3, 6, 12] as const;

export default async function PricingPage() {
  await requirePermission('MANAGE_PRICING');
  const [{ t, locale }, branches] = await Promise.all([getDictionary(), getPricing()]);
  const p = t.portal.pricing;
  const errors = t.errors as Readonly<Record<string, string>>;
  const allPlans = branches.flatMap((branch) => branch.plans.map((plan) => ({ branch, plan })));
  const missing = branches.flatMap((branch) =>
    MONTHS.filter((months) => !branch.plans.some((plan) => plan.months === months)).map(
      (months) => ({ branch, months }),
    ),
  );

  return (
    <>
      <PageHeader title={p.title} subtitle={p.subtitle} />

      <div className="grid gap-8 xl:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-8">
          {branches.map((branch) => (
            <section key={branch.branchId}>
              <h2 className="mb-3 flex items-baseline gap-2 text-lg font-semibold">
                {branch.district}
                <span className="text-sm font-normal text-ink-3">
                  {branch.city} ·{' '}
                  {(p.genders as Record<string, string>)[branch.gender] ?? branch.gender}
                </span>
              </h2>
              <div className="flex flex-col gap-4">
                {branch.plans.map((plan) => (
                  <Card key={plan.id} className="p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">{monthsLabel(t, plan.months)}</h3>
                      {plan.stale ? (
                        <span title={p.staleHint}>
                          <Chip tone="warning">{p.stale}</Chip>
                        </span>
                      ) : (
                        <Chip tone="mint">
                          {format(p.verified, { date: formatDate(plan.verifiedAt, locale) })}
                        </Chip>
                      )}
                    </div>
                    <PlanEditor
                      plan={plan}
                      action={savePlan.bind(null, plan.id)}
                      errors={errors}
                      labels={{
                        price: p.price,
                        renewal: p.renewal,
                        joiningFee: p.joiningFee,
                        freezeDays: p.freezeDays,
                        refundDays: p.refundDays,
                        save: p.saveConfirm,
                        saved: p.saved,
                        saving: t.common.loading,
                      }}
                    />
                    <div className="mt-5 border-t border-line pt-4">
                      <h4 className="text-sm font-semibold text-ink-2">{p.offers}</h4>
                      {plan.offers.length === 0 ? (
                        <p className="mt-2 text-sm text-ink-3">{p.noOffers}</p>
                      ) : (
                        <ul className="mt-2 flex flex-col divide-y divide-line">
                          {plan.offers.map((offer) => (
                            <li
                              key={offer.id}
                              className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                            >
                              <div className="min-w-0">
                                <p className="font-medium">{offer.title}</p>
                                <p className="text-xs text-ink-3">
                                  <span className="num font-semibold text-ink">
                                    {formatInt(offer.price)} {t.common.sar}
                                  </span>{' '}
                                  <span className="num">
                                    {format(p.was, { price: formatInt(offer.wasPrice) })} ·{' '}
                                    {format(p.off, { percent: offer.percentOff })}
                                  </span>{' '}
                                  · {formatDate(offer.startsAt, locale, true)} →{' '}
                                  {formatDate(offer.endsAt, locale, true)}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <Chip tone={OFFER_TONE[offer.status]}>
                                  {p.offerStatus[offer.status]}
                                </Chip>
                                {offer.status === 'PENDING_REVIEW' ||
                                offer.status === 'LIVE' ||
                                offer.status === 'SCHEDULED' ? (
                                  <ActionButton
                                    action={withdrawOffer.bind(null, offer.id)}
                                    label={offer.status === 'PENDING_REVIEW' ? p.withdraw : p.end}
                                    confirm={
                                      offer.status === 'PENDING_REVIEW' ? undefined : p.confirmEnd
                                    }
                                    variant="danger"
                                    errors={errors}
                                  />
                                ) : null}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="flex flex-col gap-6">
          <Card className="p-6 xl:sticky xl:top-8">
            <h2 className="font-semibold">{p.newOffer}</h2>
            <p className="mt-1 text-sm text-ink-2">{p.newOfferHint}</p>
            <ActionForm
              action={submitOffer}
              submitLabel={p.submit}
              pendingLabel={t.common.loading}
              successMessage={p.submitted}
              errors={errors}
              resetOnSuccess
              className="mt-5"
            >
              <Field label={p.plan} htmlFor="offer-plan">
                <Select id="offer-plan" name="planId" required>
                  {allPlans.map(({ branch, plan }) => (
                    <option key={plan.id} value={plan.id}>
                      {branch.district} · {monthsLabel(t, plan.months)} · {formatInt(plan.price)}{' '}
                      {t.common.sar}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={p.offerTitle} htmlFor="offer-title">
                <Input
                  id="offer-title"
                  name="title"
                  required
                  minLength={3}
                  maxLength={60}
                  placeholder={p.offerTitlePlaceholder}
                />
              </Field>
              <Field label={p.offerPrice} htmlFor="offer-price">
                <Input id="offer-price" name="price" type="number" min={1} required dir="ltr" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={p.startsAt} htmlFor="offer-start">
                  <Input
                    id="offer-start"
                    name="startsAt"
                    type="datetime-local"
                    defaultValue={riyadhInputIn(0)}
                    required
                    dir="ltr"
                  />
                </Field>
                <Field label={p.endsAt} htmlFor="offer-end">
                  <Input
                    id="offer-end"
                    name="endsAt"
                    type="datetime-local"
                    defaultValue={riyadhInputIn(14)}
                    required
                    dir="ltr"
                  />
                </Field>
              </div>
            </ActionForm>
          </Card>

          {missing.length > 0 ? (
            <Card className="p-6">
              <h2 className="font-semibold">{p.addPlan}</h2>
              <p className="mt-1 text-sm text-ink-2">{p.addPlanHint}</p>
              <ActionForm
                action={addPlan}
                submitLabel={p.add}
                successMessage={p.added}
                errors={errors}
                className="mt-5"
                submitVariant="secondary"
              >
                <Field label={`${p.branch} · ${p.months}`} htmlFor="plan-slot">
                  <Select id="plan-slot" name="slot" required>
                    {missing.map(({ branch, months }) => (
                      <option
                        key={`${branch.branchId}:${months}`}
                        value={`${branch.branchId}:${months}`}
                      >
                        {branch.district} · {monthsLabel(t, months)}
                      </option>
                    ))}
                  </Select>
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label={p.price} htmlFor="plan-price">
                    <Input id="plan-price" name="price" type="number" min={1} required dir="ltr" />
                  </Field>
                  <Field label={p.renewal} htmlFor="plan-renewal">
                    <Input
                      id="plan-renewal"
                      name="renewalPrice"
                      type="number"
                      min={1}
                      required
                      dir="ltr"
                    />
                  </Field>
                  <Field label={p.joiningFee} htmlFor="plan-fee">
                    <Input
                      id="plan-fee"
                      name="joiningFee"
                      type="number"
                      min={0}
                      defaultValue={0}
                      required
                      dir="ltr"
                    />
                  </Field>
                  <Field label={p.freezeDays} htmlFor="plan-freeze">
                    <Input
                      id="plan-freeze"
                      name="freezeDays"
                      type="number"
                      min={0}
                      defaultValue={0}
                      required
                      dir="ltr"
                    />
                  </Field>
                </div>
                <Field label={p.refundDays} htmlFor="plan-refund">
                  <Input
                    id="plan-refund"
                    name="refundDays"
                    type="number"
                    min={0}
                    defaultValue={0}
                    required
                    dir="ltr"
                  />
                </Field>
              </ActionForm>
            </Card>
          ) : null}
        </aside>
      </div>
    </>
  );
}
