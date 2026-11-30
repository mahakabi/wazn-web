'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { type ActionResult, runAction as run } from '@/lib/api/run-action';
import { serverApi } from '@/lib/api/server-api';
import { type DeskBooking, type PortalProfile } from './portal-types';

export type { ActionResult } from '@/lib/api/run-action';

const profileSchema = z.object({
  bioEn: z.string().max(500),
  bioAr: z.string().max(500),
  instagram: z.string().max(31),
  brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export async function updateProfile(
  _previous: ActionResult<PortalProfile> | null,
  formData: FormData,
): Promise<ActionResult<PortalProfile>> {
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, code: 'VALIDATION_FAILED' };
  const result = await run(() =>
    serverApi<PortalProfile>('/v1/gym/profile', { method: 'PATCH', body: parsed.data }),
  );
  if (result.ok) revalidatePath('/portal', 'layout');
  return result;
}

export async function deletePost(postId: string): Promise<ActionResult<null>> {
  const result = await run(async () => {
    await serverApi(`/v1/gym/posts/${encodeURIComponent(postId)}`, { method: 'DELETE' });
    return null;
  });
  if (result.ok) revalidatePath('/portal/posts');
  return result;
}

const codeSchema = z.string().trim().min(4).max(12);

export async function verifyCode(code: string): Promise<ActionResult<DeskBooking>> {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return { ok: false, code: 'INVALID_BOOKING_CODE' };
  return run(() =>
    serverApi<DeskBooking>('/v1/gym/codes/verify', { method: 'POST', body: { code: parsed.data } }),
  );
}

/** Front desk by the member's mobile number: their paid, unused bookings at this gym. */
export async function findByPhone(phone: string): Promise<ActionResult<DeskBooking[]>> {
  return run(() =>
    serverApi<DeskBooking[]>('/v1/gym/codes/by-phone', { method: 'POST', body: { phone } }),
  );
}

export async function confirmCode(code: string): Promise<ActionResult<DeskBooking>> {
  const result = await run(() =>
    serverApi<DeskBooking>(`/v1/gym/codes/${encodeURIComponent(code)}/confirm`, {
      method: 'POST',
    }),
  );
  if (result.ok) revalidatePath('/portal', 'layout');
  return result;
}
