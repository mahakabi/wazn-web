import { ApiError } from '@/lib/api/api-error';
import { type Dictionary, type ErrorCode } from './dictionaries/en';

export function errorCodeOf(error: unknown): ErrorCode {
  if (error instanceof ApiError) return error.code as ErrorCode;
  return 'UNKNOWN';
}

/** The localized message for an API error code; unknown codes get the generic one. */
export function errorMessage(t: Dictionary, code: string): string {
  return (t.errors as Record<string, string>)[code] ?? t.errors.UNKNOWN;
}
