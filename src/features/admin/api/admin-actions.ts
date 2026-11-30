'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { type ActionResult, runAction } from '@/lib/api/run-action';
import { serverApi } from '@/lib/api/server-api';
import { type InvoiceRunResult } from './admin-types';

const id = (value: string) => encodeURIComponent(value);
const RATE = /^(0(\.\d{1,3})?|1(\.0{1,3})?)$/;

/** Admin forms type percentages ("8" or "8.5"); the API stores a 0–1 rate ("0.085"). */
const percentAsRate = z
  .string()
  .trim()
  .regex(/^\d{1,2}(\.\d)?$|^100$/)
  .transform((value) => (Number(value) / 100).toFixed(3).replace(/0+$/, '').replace(/\.$/, ''))
  .refine((value) => RATE.test(value));

async function call(
  path: string,
  method: 'POST' | 'PATCH' | 'PUT',
  body: unknown,
  revalidate: string,
): Promise<ActionResult<null>> {
  const result = await runAction(async () => {
    await serverApi(path, { method, body });
    return null;
  });
  if (result.ok) revalidatePath(revalidate, 'layout');
  return result;
}

export async function setPartnerRequestStatus(
  requestId: string,
  status: 'CONTACTED' | 'REJECTED',
): Promise<ActionResult<null>> {
  return call(`/v1/admin/partner-requests/${id(requestId)}`, 'PATCH', { status }, '/admin');
}

const approveSchema = z.object({
  nameEn: z.string().trim().min(2).max(80),
  nameAr: z.string().trim().min(2).max(80),
  ownerName: z.string().trim().min(2).max(60),
  ownerEmail: z.email().max(254),
  commissionPercent: z.union([z.literal(''), percentAsRate]),
});

export async function approvePartnerRequest(
  requestId: string,
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = approveSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, code: 'VALIDATION_FAILED' };
  const { commissionPercent, ...rest } = parsed.data;
  return call(
    `/v1/admin/partner-requests/${id(requestId)}/approve`,
    'POST',
    { ...rest, ...(commissionPercent === '' ? {} : { commissionRate: commissionPercent }) },
    '/admin',
  );
}

const gymSchema = z.object({
  status: z.enum(['DRAFT', 'LISTED', 'PARTNER']),
  commissionPercent: z.union([z.literal(''), percentAsRate]),
});

export async function updateGym(
  gymId: string,
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = gymSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, code: 'VALIDATION_FAILED' };
  return call(
    `/v1/admin/gyms/${id(gymId)}`,
    'PATCH',
    {
      status: parsed.data.status,
      commissionRate: parsed.data.commissionPercent === '' ? null : parsed.data.commissionPercent,
    },
    '/admin/gyms',
  );
}

const branchSchema = z.object({
  district: z.string().trim().min(2).max(60),
  city: z.string().trim().min(2).max(60),
  gender: z.enum(['WOMEN', 'MEN', 'MIXED']),
  lat: z.coerce.number().min(16).max(33),
  lng: z.coerce.number().min(34).max(56),
});

export async function addBranch(
  gymId: string,
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = branchSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, code: 'VALIDATION_FAILED' };
  return call(`/v1/admin/gyms/${id(gymId)}/branches`, 'POST', parsed.data, '/admin/gyms');
}

export async function verifyPlan(planId: string): Promise<ActionResult<null>> {
  return call(`/v1/admin/plans/${id(planId)}/verify`, 'POST', undefined, '/admin');
}

export async function reviewOffer(
  offerId: string,
  decision: 'approve' | 'reject',
): Promise<ActionResult<null>> {
  return call(`/v1/admin/offers/${id(offerId)}/${decision}`, 'POST', undefined, '/admin');
}

export async function runInvoices(
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<InvoiceRunResult>> {
  const period = z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .safeParse(formData.get('period'));
  if (!period.success) return { ok: false, code: 'VALIDATION_FAILED' };
  const result = await runAction(() =>
    serverApi<InvoiceRunResult>('/v1/admin/invoices/run', {
      method: 'POST',
      body: { period: period.data },
    }),
  );
  if (result.ok) revalidatePath('/admin', 'layout');
  return result;
}

export async function markInvoicePaid(
  invoiceId: string,
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const reference = z.string().trim().min(3).max(60).safeParse(formData.get('reference'));
  if (!reference.success) return { ok: false, code: 'VALIDATION_FAILED' };
  return call(
    `/v1/admin/invoices/${id(invoiceId)}/pay`,
    'POST',
    { reference: reference.data },
    '/admin',
  );
}

export async function resolveReport(reportId: string): Promise<ActionResult<null>> {
  return call(`/v1/admin/reports/${id(reportId)}/resolve`, 'POST', undefined, '/admin');
}

const settingsSchema = z.object({
  commissionPercent: percentAsRate,
  codeValidityDays: z.coerce.number().int().min(1).max(60),
  priceFreshnessDays: z.coerce.number().int().min(1).max(365),
});

export async function saveSettings(
  _previous: ActionResult<unknown> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, code: 'VALIDATION_FAILED' };
  return call(
    '/v1/admin/settings',
    'PUT',
    {
      defaultCommissionRate: parsed.data.commissionPercent,
      codeValidityDays: parsed.data.codeValidityDays,
      priceFreshnessDays: parsed.data.priceFreshnessDays,
    },
    '/admin',
  );
}
