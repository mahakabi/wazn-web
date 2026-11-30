import 'server-only';
import { cookies } from 'next/headers';
import { env } from '@/lib/env';
import { ACCESS_COOKIE } from '@/lib/session/cookies';
import { ApiError, toApiError } from './api-error';

interface ApiRequest {
  readonly method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  readonly body?: unknown;
  readonly auth?: boolean;
}

/**
 * Calls wazn-api (JSON, or multipart when the body is FormData) from the Next.js server with the session's access token. The proxy keeps
 * that token fresh before pages render; actions refresh it themselves (see session.ts).
 */
export async function serverApi<T>(path: string, request: ApiRequest = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const isForm = request.body instanceof FormData;
  if (request.body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  if (request.auth !== false) {
    const token = (await cookies()).get(ACCESS_COOKIE)?.value;
    if (token === undefined) throw new ApiError(401, 'UNAUTHENTICATED', 'Sign in again');
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${env.API_URL}${path}`, {
    method: request.method ?? 'GET',
    headers,
    body:
      request.body === undefined
        ? undefined
        : isForm
          ? (request.body as FormData)
          : JSON.stringify(request.body),
    cache: 'no-store',
  });
  if (!response.ok) throw await toApiError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
