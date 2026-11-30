/**
 * Reads a JWT's `exp` without verifying it. Only used to decide *when* to refresh;
 * the API verifies every token it receives.
 */
export function jwtExpiresAt(token: string): Date | null {
  const payload = token.split('.')[1];
  if (payload === undefined) return null;
  try {
    const json = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: unknown;
    };
    return typeof json.exp === 'number' ? new Date(json.exp * 1000) : null;
  } catch {
    return null;
  }
}

/** Refresh a little before expiry so a request never races the clock. */
export const REFRESH_MARGIN_MS = 30_000;

export function needsRefresh(token: string | undefined, now: Date): boolean {
  if (token === undefined) return true;
  const expiresAt = jwtExpiresAt(token);
  return expiresAt === null || expiresAt.getTime() - REFRESH_MARGIN_MS <= now.getTime();
}
