'use server';

import { z } from 'zod';
import { ApiError } from '@/lib/api/api-error';
import { serverApi } from '@/lib/api/server-api';

const schema = z.object({
  gymName: z.string().trim().min(2).max(120),
  contactName: z.string().trim().min(2).max(120),
  email: z.email().max(120),
  phone: z.string().trim().min(9).max(20),
  city: z.string().trim().min(2).max(120),
  branchCount: z.coerce.number().int().min(1).max(200),
  message: z.string().trim().max(1000).optional(),
});

export type PartnerFormField = keyof z.infer<typeof schema>;

export type PartnerFormState =
  | { readonly status: 'idle' }
  | { readonly status: 'success' }
  | {
      readonly status: 'error';
      readonly code: string;
      readonly fields: readonly PartnerFormField[];
    };

/** Sends the "List your gym" form to the API; validated here first (zod), then by the API. */
export async function submitPartnerRequest(
  _previous: PartnerFormState,
  formData: FormData,
): Promise<PartnerFormState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fields = [
      ...new Set(parsed.error.issues.map((issue) => issue.path[0] as PartnerFormField)),
    ];
    return { status: 'error', code: 'VALIDATION_FAILED', fields };
  }
  try {
    await serverApi('/v1/partner-requests', { method: 'POST', body: parsed.data, auth: false });
    return { status: 'success' };
  } catch (error) {
    const code = error instanceof ApiError ? error.code : 'UNKNOWN';
    return { status: 'error', code, fields: code === 'INVALID_PHONE' ? ['phone'] : [] };
  }
}
