'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { type ActionResult, runAction } from '@/lib/api/run-action';
import { serverApi } from '@/lib/api/server-api';

const whole = (max: number) => z.coerce.number().int().min(0).max(max);
const id = (value: string) => encodeURIComponent(value);

/** `datetime-local` values are Riyadh wall-clock time (UTC+3, no DST). */
const riyadhDateTime = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
  .transform((value) => new Date(`${value}:00+03:00`).toISOString());

function invalid(): ActionResult<never> {
  return { ok: false, code: 'VALIDATION_FAILED' };
}

// Prices & offers -------------------------------------------------------------------------

const termsSchema = z.object({
  price: whole(100_000).min(1),
  renewalPrice: whole(100_000).min(1),
  joiningFee: whole(100_000),
  freezeDays: whole(365),
  refundDays: whole(365),
});

export async function savePlan(
  planId: string,
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = termsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid();
  const result = await runAction(async () => {
    await serverApi(`/v1/gym/plans/${id(planId)}`, { method: 'PUT', body: parsed.data });
    return null;
  });
  if (result.ok) revalidatePath('/portal/pricing');
  return result;
}

const newPlanSchema = termsSchema.extend({
  branchId: z.string().min(1),
  months: z.coerce
    .number()
    .pipe(z.union([z.literal(1), z.literal(3), z.literal(6), z.literal(12)])),
});

export async function addPlan(
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  // The form sends branch and length together as "branchId:months".
  const [branchId = '', months = ''] = String(formData.get('slot') ?? '').split(':');
  const parsed = newPlanSchema.safeParse({ ...Object.fromEntries(formData), branchId, months });
  if (!parsed.success) return invalid();
  const result = await runAction(async () => {
    await serverApi('/v1/gym/plans', { method: 'POST', body: parsed.data });
    return null;
  });
  if (result.ok) revalidatePath('/portal/pricing');
  return result;
}

const offerSchema = z.object({
  planId: z.string().min(1),
  title: z.string().trim().min(3).max(60),
  price: whole(100_000).min(1),
  startsAt: riyadhDateTime,
  endsAt: riyadhDateTime,
});

export async function submitOffer(
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = offerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid();
  const result = await runAction(async () => {
    await serverApi('/v1/gym/offers', { method: 'POST', body: parsed.data });
    return null;
  });
  if (result.ok) revalidatePath('/portal/pricing');
  return result;
}

export async function withdrawOffer(offerId: string): Promise<ActionResult<null>> {
  const result = await runAction(async () => {
    await serverApi(`/v1/gym/offers/${id(offerId)}`, { method: 'DELETE' });
    return null;
  });
  if (result.ok) revalidatePath('/portal/pricing');
  return result;
}

// Coupons ---------------------------------------------------------------------------------

const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{3,20}$/),
  kind: z.enum(['PERCENT', 'AMOUNT']),
  value: whole(100_000).min(1),
  maxRedemptions: z
    .string()
    .trim()
    .transform((value) => (value === '' ? undefined : Number(value)))
    .pipe(z.number().int().min(1).max(1_000_000).optional()),
  startsAt: riyadhDateTime,
  endsAt: riyadhDateTime,
});

export async function createCoupon(
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = couponSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, code: 'COUPON_TERMS_INVALID' };
  const result = await runAction(async () => {
    await serverApi('/v1/gym/coupons', { method: 'POST', body: parsed.data });
    return null;
  });
  if (result.ok) revalidatePath('/portal/coupons');
  return result;
}

export async function setCouponActive(
  couponId: string,
  active: boolean,
): Promise<ActionResult<null>> {
  const result = await runAction(async () => {
    await serverApi(`/v1/gym/coupons/${id(couponId)}`, { method: 'PATCH', body: { active } });
    return null;
  });
  if (result.ok) revalidatePath('/portal/coupons');
  return result;
}

export async function deleteCoupon(couponId: string): Promise<ActionResult<null>> {
  const result = await runAction(async () => {
    await serverApi(`/v1/gym/coupons/${id(couponId)}`, { method: 'DELETE' });
    return null;
  });
  if (result.ok) revalidatePath('/portal/coupons');
  return result;
}

// Team ------------------------------------------------------------------------------------

const roleSchema = z.enum(['OWNER', 'BRANCH_MANAGER', 'FRONT_DESK']);
const branchSchema = z
  .string()
  .transform((value) => (value === '' ? undefined : value))
  .optional();

const inviteSchema = z.object({
  email: z.email().max(254),
  name: z.string().trim().min(2).max(60),
  role: roleSchema,
  branchId: branchSchema,
});

export async function inviteStaff(
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = inviteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid();
  const result = await runAction(async () => {
    await serverApi('/v1/gym/staff', { method: 'POST', body: parsed.data });
    return null;
  });
  if (result.ok) revalidatePath('/portal/team');
  return result;
}

export async function updateStaff(
  staffId: string,
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = z
    .object({ role: roleSchema, branchId: branchSchema })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid();
  const result = await runAction(async () => {
    await serverApi(`/v1/gym/staff/${id(staffId)}`, { method: 'PATCH', body: parsed.data });
    return null;
  });
  if (result.ok) revalidatePath('/portal/team');
  return result;
}

export async function removeStaff(staffId: string): Promise<ActionResult<null>> {
  const result = await runAction(async () => {
    await serverApi(`/v1/gym/staff/${id(staffId)}`, { method: 'DELETE' });
    return null;
  });
  if (result.ok) revalidatePath('/portal/team');
  return result;
}
