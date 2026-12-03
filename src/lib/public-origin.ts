import type { NextRequest } from 'next/server';

/**
 * The address the visitor's browser used. Behind Railway's proxy (and with `next start` bound to
 * 0.0.0.0) `request.url` names the server's own socket, which the browser cannot open.
 */
export function publicOrigin(request: NextRequest): string {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (host === null || host.startsWith('0.0.0.0')) {
    return process.env.WEB_URL ?? `http://localhost:${request.nextUrl.port || '4000'}`;
  }
  const proto =
    request.headers.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto.split(',')[0]}://${host}`;
}
