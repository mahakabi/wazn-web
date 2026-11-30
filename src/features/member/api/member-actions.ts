'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { type ActionResult, runAction } from '@/lib/api/run-action';
import { serverApi } from '@/lib/api/server-api';
import { type MemberBooking } from './member-types';

const id = (value: string) => encodeURIComponent(value);

const contactSchema = z.object({
  name: z.string().trim().min(2).max(40),
  // The API normalizes and validates Saudi mobiles (05…, +9665…, Arabic digits).
  phone: z.string().trim().min(9).max(20),
});

/**
 * Locks the price: saves the member's first name and mobile (the gym needs them at the desk),
 * creates the booking, then sends them to pay within the 15-minute hold.
 */
export async function bookPlan(
  planId: string,
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<never>> {
  const contact = contactSchema.safeParse(Object.fromEntries(formData));
  if (!contact.success) return { ok: false, code: 'INVALID_PHONE' };
  const result = await runAction(async () => {
    await serverApi('/v1/me', { method: 'PATCH', body: contact.data });
    return serverApi<MemberBooking>('/v1/bookings', { method: 'POST', body: { planId } });
  });
  if (!result.ok) return result;
  redirect(`/bookings/${result.data.id}/pay`);
}

export async function applyCoupon(
  bookingId: string,
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const code = z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]{3,20}$/)
    .safeParse(formData.get('code'));
  if (!code.success) return { ok: false, code: 'COUPON_NOT_FOUND' };
  const result = await runAction(async () => {
    await serverApi(`/v1/bookings/${id(bookingId)}/coupon`, {
      method: 'POST',
      body: { code: code.data },
    });
    return null;
  });
  if (result.ok) revalidatePath(`/bookings/${bookingId}/pay`);
  return result;
}

export async function removeCoupon(bookingId: string): Promise<ActionResult<null>> {
  const result = await runAction(async () => {
    await serverApi(`/v1/bookings/${id(bookingId)}/coupon`, { method: 'DELETE' });
    return null;
  });
  if (result.ok) revalidatePath(`/bookings/${bookingId}/pay`);
  return result;
}

const paySchema = z.discriminatedUnion('method', [
  z.object({ method: z.literal('APPLE_PAY') }),
  z.object({
    method: z.enum(['MADA', 'CARD']),
    cardNumber: z
      .string()
      .transform((value) => value.replace(/\D/g, ''))
      .pipe(z.string().regex(/^\d{12,19}$/)),
  }),
]);

/** Test mode: the mock gateway approves every card except numbers ending in 0002. */
export async function payBooking(
  bookingId: string,
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<never>> {
  const payment = paySchema.safeParse(Object.fromEntries(formData));
  if (!payment.success) return { ok: false, code: 'INVALID_CARD' };
  const result = await runAction(() =>
    serverApi(`/v1/bookings/${id(bookingId)}/pay`, { method: 'POST', body: payment.data }),
  );
  if (!result.ok) return result;
  redirect(`/bookings/${bookingId}`);
}

/** Called by the Moyasar return page: the API reads the payment and issues the booking. */
export async function confirmHostedPayment(
  bookingId: string,
  paymentId: string,
): Promise<ActionResult<null>> {
  const result = await runAction(async () => {
    await serverApi(`/v1/bookings/${id(bookingId)}/pay/hosted`, {
      method: 'POST',
      body: { paymentId },
    });
    return null;
  });
  if (result.ok) revalidatePath('/bookings', 'layout');
  return result;
}

export async function cancelBooking(bookingId: string): Promise<ActionResult<null>> {
  const result = await runAction(async () => {
    await serverApi(`/v1/bookings/${id(bookingId)}/cancel`, { method: 'POST' });
    return null;
  });
  if (result.ok) revalidatePath('/bookings', 'layout');
  return result;
}
