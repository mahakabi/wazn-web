import { type SessionTokens } from './cookies';

/** Trades a refresh token for a new session. Null when the API rejects it (signed out). */
export async function refreshSession(
  apiUrl: string,
  refreshToken: string,
): Promise<SessionTokens | null> {
  const response = await fetch(`${apiUrl}/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
    cache: 'no-store',
  });
  if (!response.ok) return null;
  return (await response.json()) as SessionTokens;
}
