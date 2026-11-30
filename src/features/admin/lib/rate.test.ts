import { describe, expect, it } from 'vitest';
import { rateToPercent } from './rate';

describe('rateToPercent', () => {
  it('shows rates as percentages', () => {
    expect(rateToPercent('0.10')).toBe('10');
    expect(rateToPercent('0.085')).toBe('8.5');
    expect(rateToPercent('0.08')).toBe('8');
  });
});
