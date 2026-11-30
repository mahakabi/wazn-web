import { describe, expect, it } from 'vitest';
import { formatCompact, formatDay, formatPercent, formatSarDecimal } from './format';

describe('portal formatting', () => {
  it('formats SAR decimals with grouping', () => {
    expect(formatSarDecimal('5391.00')).toBe('5,391');
    expect(formatSarDecimal('59.90')).toBe('59.90');
  });

  it('keeps Latin digits in Arabic', () => {
    expect(formatDay('2026-11-19', 'ar')).toMatch(/19/);
    expect(formatDay('2026-11-19', 'en')).toBe('19 Nov');
  });

  it('formats compact counts and rates', () => {
    expect(formatCompact(12400)).toBe('12.4K');
    expect(formatPercent(0.0123)).toBe('1.2%');
  });
});
