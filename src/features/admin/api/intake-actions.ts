'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { type ActionResult, runAction } from '@/lib/api/run-action';
import { serverApi } from '@/lib/api/server-api';
import { type IntakeResult } from './intake-types';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Reads the post with AI. Nothing is saved; the admin reviews what comes back. */
export async function extractOffers(
  _previous: ActionResult<IntakeResult> | null,
  formData: FormData,
): Promise<ActionResult<IntakeResult>> {
  const gymId = String(formData.get('gymId') ?? '');
  const text = String(formData.get('text') ?? '').trim();
  const url = String(formData.get('url') ?? '').trim();
  const image = formData.get('image');
  const hasImage = image instanceof File && image.size > 0;
  if (gymId === '') return { ok: false, code: 'VALIDATION_FAILED' };
  if (text === '' && url === '' && !hasImage) return { ok: false, code: 'INTAKE_EMPTY' };
  if (hasImage && (image.size > MAX_IMAGE_BYTES || !IMAGE_TYPES.includes(image.type))) {
    return { ok: false, code: 'INTAKE_IMAGE_INVALID' };
  }

  const body = new FormData();
  body.set('gymId', gymId);
  if (text !== '') body.set('text', text.slice(0, 8000));
  if (url !== '') body.set('url', url);
  if (hasImage) body.set('image', image, image.name || 'post');
  return runAction(() =>
    serverApi<IntakeResult>('/v1/admin/intake/extract', { method: 'POST', body }),
  );
}

const DAY = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** A Riyadh day as instants: [start of first day, start of the day after the last). */
function window(startDay: string, endDay: string): { startsAt: string; endsAt: string } {
  const start = new Date(`${startDay}T00:00:00+03:00`);
  const end = new Date(new Date(`${endDay}T00:00:00+03:00`).getTime() + MS_PER_DAY);
  return { startsAt: start.toISOString(), endsAt: end.toISOString() };
}

const offerSchema = z.object({
  planId: z.string().min(1),
  title: z.string().trim().min(3).max(60),
  price: z.coerce.number().int().min(1),
  startDay: DAY,
  endDay: DAY,
  source: z.enum(['instagram', 'snapchat', 'tiktok', 'x', 'website', 'screenshot', 'text']),
  confidence: z.enum(['high', 'low']),
});

export async function queueExtractedOffer(
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<{ offerId: string }>> {
  const parsed = offerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, code: 'VALIDATION_FAILED' };
  const { startDay, endDay, ...rest } = parsed.data;
  const result = await runAction(() =>
    serverApi<{ offerId: string }>('/v1/admin/intake/offers', {
      method: 'POST',
      body: { ...rest, ...window(startDay, endDay) },
    }),
  );
  if (result.ok) revalidatePath('/admin', 'layout');
  return result;
}

const couponSchema = z.object({
  gymId: z.string().min(1),
  code: z.string().trim().min(3).max(20),
  kind: z.enum(['PERCENT', 'AMOUNT']),
  value: z.coerce.number().int().min(1),
  startDay: DAY,
  endDay: DAY,
});

export async function addExtractedCoupon(
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<{ couponId: string }>> {
  const parsed = couponSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, code: 'VALIDATION_FAILED' };
  const { startDay, endDay, ...rest } = parsed.data;
  return runAction(() =>
    serverApi<{ couponId: string }>('/v1/admin/intake/coupons', {
      method: 'POST',
      body: { ...rest, ...window(startDay, endDay) },
    }),
  );
}
