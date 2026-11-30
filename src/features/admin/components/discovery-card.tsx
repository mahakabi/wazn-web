import { ActionButton } from '@/components/ui/action-button';
import { ActionForm } from '@/components/ui/action-form';
import { Alert } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Field, Input, Select } from '@/components/ui/field';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { formatInt } from '@/features/portal/lib/format';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { format } from '@/lib/i18n/locale';
import { approveDiscovery, rejectDiscovery } from '../api/discovery-actions';
import { type Discovery } from '../api/discovery-types';

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** One AI finding: what it is, where it was read, and approve (with edits) / reject. */
export function DiscoveryCard({ item, t }: { readonly item: Discovery; readonly t: Dictionary }) {
  const d = t.admin.discover;
  const errors = t.errors as Readonly<Record<string, string>>;
  // Older items said NO_PLAN for a new length; it now means "approving adds the plan".
  const newPlan = item.kind === 'PRICE' && item.planId === null;
  const blocked = item.kind === 'OFFER' && item.planId === null;
  const issueKey = newPlan ? 'NEW_PLAN' : item.issue;
  const issue = issueKey === null ? null : (d.issues as Record<string, string>)[issueKey];
  const pending = item.status === 'PENDING';
  const deal =
    item.kind === 'COUPON'
      ? `${item.code ?? ''} · ${item.couponValue ?? ''}${item.couponKind === 'PERCENT' ? '%' : ` ${t.common.sar}`}`
      : item.price !== null
        ? `${item.months === null ? '' : `${monthsLabel(t, item.months)} · `}${formatInt(item.price)} ${t.common.sar}${
            item.wasPrice !== null ? ` (${formatInt(item.wasPrice)})` : ''
          }`
        : null;
  const submit =
    item.kind === 'NEW_GYM'
      ? d.approveGym
      : item.kind === 'COUPON'
        ? d.approveCode
        : newPlan
          ? d.addPlan
          : d.approve;
  const key = item.id;

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone={item.kind === 'NEW_GYM' ? 'dark' : 'neutral'}>{d.kinds[item.kind]}</Chip>
        <h3 className="font-semibold" dir="auto">
          {item.gymName}
          {item.gymNameAr && item.gymNameAr !== item.gymName ? ` · ${item.gymNameAr}` : ''}
        </h3>
        <span className="text-sm text-ink-2">
          {[item.district, item.city].filter(Boolean).join(', ')}
        </span>
        <Chip tone={item.confidence === 'high' ? 'mint' : 'warning'}>
          {item.confidence === 'high' ? d.high : d.low}
        </Chip>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
        {item.title ? <span className="font-medium">{item.title}</span> : null}
        {deal ? <span className="num font-semibold">{deal}</span> : null}
        {item.planPrice !== null ? (
          <span className="num text-ink-2">
            {format(d.onWazn, { price: formatInt(item.planPrice) })}
          </span>
        ) : null}
        {item.endsOn ? (
          <span className="num text-ink-2">
            {d.ends} {item.endsOn}
          </span>
        ) : null}
      </div>

      <blockquote className="rounded-md bg-raised px-3 py-2 text-sm text-ink-2" dir="auto">
        <span className="block text-xs font-medium text-ink-3">{d.evidence}</span>
        {item.evidence}
      </blockquote>
      <a
        href={item.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="text-sm font-medium text-brand-text hover:underline"
      >
        {d.source}: {host(item.sourceUrl)} ↗
      </a>

      {pending && issue ? <Alert tone={newPlan ? 'info' : 'warning'}>{issue}</Alert> : null}
      {pending && blocked ? <p className="text-sm text-ink-2">{d.offerNeedsPlan}</p> : null}
      {pending && item.kind === 'NEW_GYM' ? (
        <p className="text-xs text-ink-3">{d.newGymNote}</p>
      ) : null}

      {pending && !blocked ? (
        <ActionForm
          action={approveDiscovery.bind(null, item.id)}
          submitLabel={submit}
          successMessage={d.done}
          errors={errors}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            {item.kind === 'NEW_GYM' ? (
              <>
                <Field label={d.nameAr} htmlFor={`ar-${key}`}>
                  <Input
                    id={`ar-${key}`}
                    name="nameAr"
                    defaultValue={item.gymNameAr ?? ''}
                    dir="rtl"
                  />
                </Field>
                <Field label={d.gender} htmlFor={`g-${key}`}>
                  <Select id={`g-${key}`} name="gender" defaultValue={item.gender ?? 'MIXED'}>
                    <option value="MEN">{t.portal.pricing.genders.MEN}</option>
                    <option value="WOMEN">{t.portal.pricing.genders.WOMEN}</option>
                    <option value="MIXED">{t.portal.pricing.genders.MIXED}</option>
                  </Select>
                </Field>
              </>
            ) : null}
            {item.kind === 'OFFER' ? (
              <Field label={d.offerTitle} htmlFor={`t-${key}`}>
                <Input
                  id={`t-${key}`}
                  name="title"
                  defaultValue={item.title ?? ''}
                  maxLength={60}
                />
              </Field>
            ) : null}
            {item.kind !== 'COUPON' ? (
              <Field label={d.price} htmlFor={`p-${key}`}>
                <Input
                  id={`p-${key}`}
                  name="price"
                  type="number"
                  min={1}
                  defaultValue={item.price ?? ''}
                  className="num"
                />
              </Field>
            ) : null}
            {item.kind === 'OFFER' || item.kind === 'COUPON' ? (
              <Field label={d.ends} htmlFor={`e-${key}`}>
                <Input id={`e-${key}`} name="endsOn" type="date" defaultValue={item.endsOn ?? ''} />
              </Field>
            ) : null}
          </div>
        </ActionForm>
      ) : null}
      {pending ? (
        <div>
          <ActionButton
            action={rejectDiscovery.bind(null, item.id)}
            label={d.reject}
            confirm={d.confirmReject}
            variant="danger"
            errors={errors}
          />
        </div>
      ) : null}
    </Card>
  );
}
