import { describe, expect, it } from 'vitest';
import { jwtExpiresAt, needsRefresh } from './jwt';

const token = (exp: number): string =>
  ['e30', Buffer.from(JSON.stringify({ exp })).toString('base64url'), 'sig'].join('.');

describe('jwt', () => {
  const now = new Date('2026-11-19T10:00:00Z');
  const inSeconds = (seconds: number): number => now.getTime() / 1000 + seconds;

  it('reads exp', () => {
    expect(jwtExpiresAt(token(inSeconds(60)))?.toISOString()).toBe('2026-11-19T10:01:00.000Z');
    expect(jwtExpiresAt('garbage')).toBeNull();
  });

  it('refreshes when missing, unreadable or about to expire', () => {
    expect(needsRefresh(undefined, now)).toBe(true);
    expect(needsRefresh('x.y.z', now)).toBe(true);
    expect(needsRefresh(token(inSeconds(10)), now)).toBe(true);
    expect(needsRefresh(token(inSeconds(600)), now)).toBe(false);
  });
});
