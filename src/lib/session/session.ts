import 'server-only';
import { cookies } from 'next/headers';
import { env } from '@/lib/env';
import { ACCESS_COOKIE, REFRESH_COOKIE, type SessionTokens, sessionCookies } from './cookies';
import { needsRefresh } from './jwt';
import { refreshSession } from './refresh';

const secure = (): boolean => env.NODE_ENV === 'production';

/** Stores a new session (sign-in or refresh). Server actions and route handlers only. */
export async function saveSession(tokens: SessionTokens): Promise<void> {
  const jar = await cookies();
  for (const cookie of sessionCookies(tokens, new Date(), secure())) {
    jar.set(cookie.name, cookie.value, cookie.options);
  }
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

/**
 * Makes sure the access cookie is valid before an action or upload calls the API,
 * refreshing it if needed. False when there is no usable session.
 */
export async function ensureFreshSession(): Promise<boolean> {
  const jar = await cookies();
  if (!needsRefresh(jar.get(ACCESS_COOKIE)?.value, new Date())) return true;
  const refreshToken = jar.get(REFRESH_COOKIE)?.value;
  if (refreshToken === undefined) return false;
  const tokens = await refreshSession(env.API_URL, refreshToken);
  if (tokens === null) {
    await clearSession();
    return false;
  }
  await saveSession(tokens);
  return true;
}

/** Whether this visitor has a session at all (for showing "My bookings" vs "Sign in"). */
export async function hasSession(): Promise<boolean> {
  const jar = await cookies();
  return jar.has(REFRESH_COOKIE) || jar.has(ACCESS_COOKIE);
}
