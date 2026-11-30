'use client';

import { useActionState, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { type ActionResult } from '@/lib/api/action-result';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { format } from '@/lib/i18n/locale';
import { lastDay, riyadhDay } from '../lib/riyadh-day';
import { addExtractedCoupon, extractOffers, queueExtractedOffer } from '../api/intake-actions';
import {
  type Confidence,
  type CouponSuggestion,
  type IntakePlan,
  type IntakeResult,
  type OfferSuggestion,
} from '../api/intake-types';

type Copy = Dictionary['admin']['intake'];
type Errors = Readonly<Record<string, string>>;

interface Round {
  readonly state: ActionResult<IntakeResult>;
  readonly count: number;
}

function ErrorAlert({ state, errors }: { state: ActionResult<unknown> | null; errors: Errors }) {
  if (state?.ok !== false) return null;
  return <Alert tone="error">{errors[state.code] ?? errors.UNKNOWN ?? state.code}</Alert>;
}

function Confident({ level, copy }: { level: Confidence; copy: Copy }) {
  return (
    <Chip tone={level === 'high' ? 'mint' : 'warning'}>
      {level === 'high' ? copy.high : copy.low}
    </Chip>
  );
}

function Evidence({ text, copy }: { text: string; copy: Copy }) {
  return (
    <blockquote className="rounded-md bg-raised px-3 py-2 text-sm text-ink-2" dir="auto">
      <span className="block text-xs font-medium text-ink-3">{copy.evidence}</span>
      {text}
    </blockquote>
  );
}

function planLabel(plan: IntakePlan, months: Readonly<Record<string, string>>, sar: string) {
  return `${plan.branchDistrict} · ${months[String(plan.months)] ?? plan.months} · ${plan.price} ${sar}`;
}

function OfferCard(props: {
  uid: string;
  offer: OfferSuggestion;
  plans: readonly IntakePlan[];
  source: IntakeResult['source'];
  today: string;
  copy: Copy;
  months: Readonly<Record<string, string>>;
  sar: string;
  errors: Errors;
}) {
  const { offer, plans, copy, months, sar, errors, uid } = props;
  const [state, action, pending] = useActionState(queueExtractedOffer, null);
  const [planId, setPlanId] = useState(offer.planId ?? '');
  const choices =
    offer.planIds.length > 0 ? plans.filter((p) => offer.planIds.includes(p.planId)) : plans;
  const plan = plans.find((p) => p.planId === planId);
  const issue = offer.issue === null ? null : (copy.issues as Record<string, string>)[offer.issue];
  const done = state?.ok === true;

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold" dir="auto">
          {offer.title}
        </h3>
        <Confident level={offer.confidence} copy={copy} />
        {offer.postedWasPrice === null ? null : (
          <span className="text-xs text-ink-3">
            {format(copy.postedWas, { price: offer.postedWasPrice })}
          </span>
        )}
      </div>
      <Evidence text={offer.evidence} copy={copy} />
      {issue === undefined || issue === null || done ? null : <Alert tone="warning">{issue}</Alert>}
      <form action={action} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="source" value={props.source} />
        <input type="hidden" name="confidence" value={offer.confidence} />
        <div className="sm:col-span-2">
          <Field
            label={copy.plan}
            htmlFor={`plan-${uid}`}
            hint={plan === undefined ? undefined : format(copy.wasNote, { price: plan.price })}
          >
            <Select
              id={`plan-${uid}`}
              name="planId"
              required
              value={planId}
              onChange={(event) => setPlanId(event.target.value)}
            >
              <option value="">{copy.pickPlan}</option>
              {choices.map((choice) => (
                <option key={choice.planId} value={choice.planId}>
                  {planLabel(choice, months, sar)}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label={copy.offerTitle} htmlFor={`title-${uid}`}>
          <Input
            id={`title-${uid}`}
            name="title"
            defaultValue={offer.title}
            minLength={3}
            maxLength={60}
            required
          />
        </Field>
        <Field label={copy.price} htmlFor={`price-${uid}`}>
          <Input
            id={`price-${uid}`}
            name="price"
            type="number"
            min={1}
            defaultValue={offer.price}
            required
            className="num"
          />
        </Field>
        <Field label={copy.starts} htmlFor={`start-${uid}`}>
          <Input
            id={`start-${uid}`}
            name="startDay"
            type="date"
            defaultValue={riyadhDay(offer.startsAt)}
            min={props.today}
            required
          />
        </Field>
        <Field label={copy.ends} htmlFor={`end-${uid}`}>
          <Input
            id={`end-${uid}`}
            name="endDay"
            type="date"
            defaultValue={offer.endsAt === null ? '' : lastDay(offer.endsAt)}
            min={props.today}
            required
          />
        </Field>
        <div className="flex flex-col gap-3 sm:col-span-2">
          <ErrorAlert state={state} errors={errors} />
          {done ? (
            <Alert tone="success">{copy.queued}</Alert>
          ) : (
            <div>
              <Button type="submit" disabled={pending}>
                {copy.queue}
              </Button>
            </div>
          )}
        </div>
      </form>
    </Card>
  );
}

function CouponCard(props: {
  uid: string;
  coupon: CouponSuggestion;
  gymId: string;
  today: string;
  copy: Copy;
  errors: Errors;
}) {
  const { coupon, copy, errors, uid } = props;
  const [state, action, pending] = useActionState(addExtractedCoupon, null);
  const issue =
    coupon.issue === null ? null : (copy.issues as Record<string, string>)[coupon.issue];
  const done = state?.ok === true;

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="num font-semibold tracking-wide">{coupon.code}</h3>
        <Confident level={coupon.confidence} copy={copy} />
      </div>
      <Evidence text={coupon.evidence} copy={copy} />
      {issue === undefined || issue === null || done ? null : <Alert tone="warning">{issue}</Alert>}
      <form action={action} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="gymId" value={props.gymId} />
        <Field label={copy.code} htmlFor={`code-${uid}`}>
          <Input
            id={`code-${uid}`}
            name="code"
            defaultValue={coupon.code}
            minLength={3}
            maxLength={20}
            required
            className="num uppercase"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={copy.kind} htmlFor={`kind-${uid}`}>
            <Select id={`kind-${uid}`} name="kind" defaultValue={coupon.kind}>
              <option value="PERCENT">{copy.percent}</option>
              <option value="AMOUNT">{copy.amount}</option>
            </Select>
          </Field>
          <Field label={copy.value} htmlFor={`value-${uid}`}>
            <Input
              id={`value-${uid}`}
              name="value"
              type="number"
              min={1}
              defaultValue={coupon.value}
              required
              className="num"
            />
          </Field>
        </div>
        <Field label={copy.starts} htmlFor={`cstart-${uid}`}>
          <Input
            id={`cstart-${uid}`}
            name="startDay"
            type="date"
            defaultValue={riyadhDay(coupon.startsAt)}
            min={props.today}
            required
          />
        </Field>
        <Field label={copy.ends} htmlFor={`cend-${uid}`}>
          <Input
            id={`cend-${uid}`}
            name="endDay"
            type="date"
            defaultValue={coupon.endsAt === null ? '' : lastDay(coupon.endsAt)}
            min={props.today}
            required
          />
        </Field>
        <div className="flex flex-col gap-3 sm:col-span-2">
          <ErrorAlert state={state} errors={errors} />
          {done ? (
            <Alert tone="success">{copy.couponAdded}</Alert>
          ) : (
            <div>
              <Button type="submit" variant="secondary" disabled={pending}>
                {copy.addCoupon}
              </Button>
            </div>
          )}
        </div>
      </form>
    </Card>
  );
}

/** Admin AI intake: source in, reviewed suggestions out. */
export function IntakeWorkbench({
  gyms,
  copy,
  months,
  sar,
  errors,
  today,
}: {
  readonly gyms: readonly { readonly id: string; readonly name: string }[];
  readonly copy: Copy;
  readonly months: Readonly<Record<string, string>>;
  readonly sar: string;
  readonly errors: Errors;
  readonly today: string;
}) {
  // Controlled, so a retry after an error doesn't make the admin pick and paste again.
  const [gymId, setGymId] = useState('');
  const [text, setText] = useState('');
  // Each read is a new round, so the suggestion forms below start fresh.
  const [round, action, pending] = useActionState(
    async (previous: Round | null, formData: FormData): Promise<Round> => ({
      state: await extractOffers(null, formData),
      count: (previous?.count ?? 0) + 1,
    }),
    null,
  );
  const state = round?.state ?? null;
  const result = state?.ok === true ? state.data : null;

  return (
    <div className="flex flex-col gap-8">
      <Card className="p-5 sm:p-6">
        <form action={action} className="flex flex-col gap-5">
          <Field label={copy.gym} htmlFor="intake-gym">
            <Select
              id="intake-gym"
              name="gymId"
              required
              value={gymId}
              onChange={(event) => setGymId(event.target.value)}
            >
              <option value="" disabled>
                {copy.pickGym}
              </option>
              {gyms.map((gym) => (
                <option key={gym.id} value={gym.id}>
                  {gym.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={copy.text} htmlFor="intake-text" hint={copy.textHint}>
            <Textarea
              id="intake-text"
              name="text"
              maxLength={8000}
              dir="auto"
              rows={5}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={copy.url} htmlFor="intake-url" hint={copy.urlHint}>
              <Input
                id="intake-url"
                name="url"
                type="url"
                inputMode="url"
                placeholder="https://"
                dir="ltr"
              />
            </Field>
            <Field label={copy.image} htmlFor="intake-image" hint={copy.imageHint}>
              <Input
                id="intake-image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="py-2 file:me-3 file:rounded-sm file:border-0 file:bg-raised file:px-3 file:py-1 file:text-sm"
              />
            </Field>
          </div>
          <ErrorAlert state={state} errors={errors} />
          <div>
            <Button type="submit" disabled={pending}>
              {pending ? copy.reading : copy.read}
            </Button>
          </div>
        </form>
      </Card>

      {result === null ? null : (
        <div className="flex flex-col gap-6">
          <Alert tone={result.offers.length + result.coupons.length === 0 ? 'warning' : 'success'}>
            {result.offers.length + result.coupons.length === 0
              ? copy.nothing
              : format(copy.found, {
                  offers: result.offers.length,
                  coupons: result.coupons.length,
                  gym: result.gymName,
                })}
          </Alert>
          {result.notes === null ? null : (
            <p className="text-sm text-ink-2" dir="auto">
              <b>{copy.note}:</b> {result.notes}
            </p>
          )}
          {result.offers.length === 0 ? null : (
            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold">{copy.offers}</h2>
              {result.offers.map((offer, index) => (
                <OfferCard
                  key={`${round?.count ?? 0}-o${index}`}
                  uid={`o${index}`}
                  offer={offer}
                  plans={result.plans}
                  source={result.source}
                  today={today}
                  copy={copy}
                  months={months}
                  sar={sar}
                  errors={errors}
                />
              ))}
            </section>
          )}
          {result.coupons.length === 0 ? null : (
            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold">{copy.coupons}</h2>
              {result.coupons.map((coupon, index) => (
                <CouponCard
                  key={`${round?.count ?? 0}-c${index}`}
                  uid={`c${index}`}
                  coupon={coupon}
                  gymId={result.gymId}
                  today={today}
                  copy={copy}
                  errors={errors}
                />
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
