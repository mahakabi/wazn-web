import { describe, expect, it } from 'vitest';
import { cityById, DEFAULT_CITY } from './cities';
import { km, sar } from './format';

describe('member formatting', () => {
  it('formats riyals and distances', () => {
    expect(sar(2596)).toBe('2,596');
    expect(km(1234)).toBe('1.2');
    expect(km(23_400)).toBe('23');
  });

  it('falls back to Riyadh for an unknown city', () => {
    expect(cityById('jeddah').en).toBe('Jeddah');
    expect(cityById('nowhere')).toBe(DEFAULT_CITY);
  });
});
