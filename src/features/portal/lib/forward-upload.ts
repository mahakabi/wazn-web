import 'server-only';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { ACCESS_COOKIE } from '@/lib/session/cookies';
import { ensureFreshSession } from '@/lib/session/session';

/**
 * Streams a multipart upload from the browser to wazn-api with the session's token.
 * Uploads go through a route handler (not a server action) so large videos aren't capped
 * by the server-action body limit.
 */
export async function forwardUpload(request: Request, apiPath: string): Promise<NextResponse> {
  if (!(await ensureFreshSession())) {
    return NextResponse.json(
      { code: 'UNAUTHENTICATED', message: 'Sign in again' },
      { status: 401 },
    );
  }
  const token = (await cookies()).get(ACCESS_COOKIE)?.value ?? '';
  const form = await request.formData();
  const response = await fetch(`${env.API_URL}${apiPath}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
    cache: 'no-store',
  });
  const body: unknown = await response.json().catch(() => ({ code: 'UNKNOWN' }));
  return NextResponse.json(body, { status: response.status });
}
