import { describe, expect, it } from 'vitest';
import { lastDay, riyadhDay } from './riyadh-day';

describe('riyadhDay', () => {
  it('uses Riyadh time, not UTC', () => {
    expect(riyadhDay('2026-11-19T22:30:00.000Z')).toBe('2026-11-20');
    expect(riyadhDay('2026-11-19T20:59:00.000Z')).toBe('2026-11-19');
  });

  it('shows the last day a window includes', () => {
    expect(lastDay('2026-12-15T21:00:00.000Z')).toBe('2026-12-15');
  });
});
