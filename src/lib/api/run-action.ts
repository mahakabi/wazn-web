import 'server-only';
import { ApiError } from './api-error';
import { ensureFreshSession } from '@/lib/session/session';

import { type ActionResult } from './action-result';

export type { ActionResult } from './action-result';

/** Runs an API call for a server action: fresh session first, API errors become codes. */
export async function runAction<T>(call: () => Promise<T>): Promise<ActionResult<T>> {
  if (!(await ensureFreshSession())) return { ok: false, code: 'UNAUTHENTICATED' };
  try {
    return { ok: true, data: await call() };
  } catch (error) {
    return { ok: false, code: error instanceof ApiError ? error.code : 'UNKNOWN' };
  }
}
