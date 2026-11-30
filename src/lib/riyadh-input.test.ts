import { describe, expect, it } from 'vitest';
import { riyadhInputIn, riyadhInputValue } from './riyadh-input';

describe('riyadh input values', () => {
  it('shows instants as Riyadh wall-clock time', () => {
    expect(riyadhInputValue(new Date('2026-11-20T21:30:00Z'))).toBe('2026-11-21T00:30');
  });

  it('offsets by whole days and rounds to the hour', () => {
    expect(riyadhInputIn(2, new Date('2026-11-20T10:45:00Z'))).toBe('2026-11-22T13:00');
  });
});
