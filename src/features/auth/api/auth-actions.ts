'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { ApiError } from '@/lib/api/api-error';
import { serverApi } from '@/lib/api/server-api';
import { getLocale } from '@/lib/i18n/get-dictionary';
import { REFRESH_COOKIE, type SessionTokens } from '@/lib/session/cookies';
import { clearSession, saveSession } from '@/lib/session/session';

export type AuthState =
  | { readonly step: 'email'; readonly error?: string }
  | {
      readonly step: 'code';
      readonly email: string;
      readonly resendAfterSeconds: number;
      readonly sentAt: number;
      readonly error?: string;
    };

const emailSchema = z.email().max(254);
const codeSchema = z.string().regex(/^\d{6}$/);

function codeOf(error: unknown): string {
  return error instanceof ApiError ? error.code : 'UNKNOWN';
}

type Home = '/portal' | '/admin' | '/bookings';

/** Where each role may land after signing in. */
const ALLOWED: Readonly<Record<Home, readonly string[]>> = {
  '/admin': ['/admin'],
  '/portal': ['/portal'],
  '/bookings': ['/bookings', '/book/', '/gyms', '/account'],
};

/** Only same-site paths for the caller's role, so `from` can't be used as an open redirect. */
function safeFrom(value: FormDataEntryValue | null, home: Home): string {
  if (typeof value !== 'string' || value.startsWith('//') || !value.startsWith('/')) return home;
  return ALLOWED[home].some((prefix) => value === prefix || value.startsWith(prefix))
    ? value
    : home;
}

async function requestCode(email: string): Promise<AuthState> {
  try {
    const sent = await serverApi<{ resendAfterSeconds: number }>('/v1/auth/otp/request', {
      method: 'POST',
      body: { email, locale: await getLocale() },
      auth: false,
    });
    return { step: 'code', email, resendAfterSeconds: sent.resendAfterSeconds, sentAt: Date.now() };
  } catch (error) {
    return { step: 'email', error: codeOf(error) };
  }
}

/**
 * Two-step email sign-in in one action: `intent` is `send` (email → code), `resend`,
 * `verify` (code → session) or `restart`.
 */
export async function authenticate(previous: AuthState, formData: FormData): Promise<AuthState> {
  const intent = formData.get('intent');
  if (intent === 'restart') return { step: 'email' };

  if (intent === 'send' || intent === 'resend') {
    const email = emailSchema.safeParse(
      intent === 'resend' && previous.step === 'code' ? previous.email : formData.get('email'),
    );
    if (!email.success) return { step: 'email', error: 'INVALID_EMAIL' };
    return requestCode(email.data.trim().toLowerCase());
  }

  if (previous.step !== 'code') return { step: 'email' };
  const code = codeSchema.safeParse(formData.get('code'));
  if (!code.success) return { ...previous, error: 'INVALID_OTP' };

  let home: Home = '/bookings';
  try {
    const session = await serverApi<SessionTokens>('/v1/auth/otp/verify', {
      method: 'POST',
      body: { email: previous.email, code: code.data },
      auth: false,
    });
    await saveSession(session);
    // Members go to their bookings, gym staff to the portal, the Wazn team to the dashboard.
    const me = await serverApi<{ role: string }>('/v1/me');
    if (me.role === 'ADMIN') home = '/admin';
    else if (me.role === 'GYM_STAFF') {
      await serverApi('/v1/gym/me');
      home = '/portal';
    }
  } catch (error) {
    if (codeOf(error) === 'NOT_GYM_STAFF' || codeOf(error) === 'FORBIDDEN') {
      await clearSession();
      return { step: 'email', error: 'NOT_GYM_STAFF' };
    }
    return { ...previous, error: codeOf(error) };
  }
  redirect(safeFrom(formData.get('from'), home));
}

export async function signOut(): Promise<void> {
  const refreshToken = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (refreshToken !== undefined) {
    try {
      await serverApi('/v1/auth/logout', { method: 'POST', body: { refreshToken }, auth: false });
    } catch {
      // Already invalid: signing out locally is enough.
    }
  }
  await clearSession();
  redirect('/login');
}
