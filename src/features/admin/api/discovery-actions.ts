'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { type ActionResult, runAction } from '@/lib/api/run-action';
import { serverApi } from '@/lib/api/server-api';
import { type RunLog } from './discovery-types';

const id = (value: string) => encodeURIComponent(value);

export async function runDiscovery(): Promise<ActionResult<{ runId: string }>> {
  return runAction(() =>
    serverApi<{ runId: string }>('/v1/admin/discoveries/run', { method: 'POST', body: {} }),
  );
}

/** New live events of a run (polled by the page while it searches). */
export async function getRunLog(runId: string, after: number): Promise<ActionResult<RunLog>> {
  return runAction(() =>
    serverApi<RunLog>(`/v1/admin/discoveries/runs/${id(runId)}/log?after=${after}`),
  );
}

const optionalText = (min: number, max: number) =>
  z.union([z.literal(''), z.string().trim().min(min).max(max)]).optional();

const approveSchema = z.object({
  price: z.union([z.literal(''), z.coerce.number().int().min(1).max(100_000)]).optional(),
  title: optionalText(3, 60),
  endsOn: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional(),
  nameAr: optionalText(2, 80),
  gender: z.union([z.literal(''), z.enum(['WOMEN', 'MEN', 'MIXED'])]).optional(),
});

/** Approve with the admin's edits; empty fields keep what the AI read. */
export async function approveDiscovery(
  discoveryId: string,
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<{ resultId: string }>> {
  const parsed = approveSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, code: 'VALIDATION_FAILED' };
  const body = Object.fromEntries(
    Object.entries(parsed.data).filter(([, value]) => value !== '' && value !== undefined),
  );
  const result = await runAction(() =>
    serverApi<{ resultId: string }>(`/v1/admin/discoveries/${id(discoveryId)}/approve`, {
      method: 'POST',
      body,
    }),
  );
  if (result.ok) revalidatePath('/admin', 'layout');
  return result;
}

export async function rejectDiscovery(discoveryId: string): Promise<ActionResult<null>> {
  const result = await runAction(async () => {
    await serverApi(`/v1/admin/discoveries/${id(discoveryId)}/reject`, { method: 'POST' });
    return null;
  });
  if (result.ok) revalidatePath('/admin/discover');
  return result;
}

export async function linkGymPlaces(
  gymId: string,
): Promise<ActionResult<{ linked: number; total: number }>> {
  const result = await runAction(() =>
    serverApi<{ linked: number; total: number }>(`/v1/admin/discoveries/link-places/${id(gymId)}`, {
      method: 'POST',
    }),
  );
  if (result.ok) revalidatePath('/admin/gyms');
  return result;
}
