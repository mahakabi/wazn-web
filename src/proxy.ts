import { type NextRequest, NextResponse } from 'next/server';
import { ACCESS_COOKIE, REFRESH_COOKIE, sessionCookies } from '@/lib/session/cookies';
import { needsRefresh } from '@/lib/session/jwt';
import { refreshSession } from '@/lib/session/refresh';
import { publicOrigin } from '@/lib/public-origin';

const API_URL = process.env.API_URL ?? 'http://localhost:3000';

/**
 * Guards signed-in pages (member bookings, the gym portal, the admin dashboard): keeps the access token fresh (rotating the refresh token) before
 * pages render, and sends signed-out visitors to /login. Role checks happen in the API.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!needsRefresh(access, new Date())) return NextResponse.next();

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  const tokens = refreshToken === undefined ? null : await refreshSession(API_URL, refreshToken);
  if (tokens === null) {
    const login = new URL('/login', publicOrigin(request));
    login.searchParams.set('from', request.nextUrl.pathname + request.nextUrl.search);
    const redirect = NextResponse.redirect(login);
    redirect.cookies.delete(ACCESS_COOKIE);
    redirect.cookies.delete(REFRESH_COOKIE);
    return redirect;
  }

  const cookies = sessionCookies(tokens, new Date(), process.env.NODE_ENV === 'production');
  // The page rendering this request must already see the new token…
  for (const cookie of cookies) request.cookies.set(cookie.name, cookie.value);
  const response = NextResponse.next({ request: { headers: request.headers } });
  // …and the browser keeps it for the next ones.
  for (const cookie of cookies) response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}

export const config = {
  matcher: [
    '/portal/:path*',
    '/admin/:path*',
    '/bookings/:path*',
    '/book/:path*',
    '/account/:path*',
  ],
};
