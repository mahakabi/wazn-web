import { describe, expect, it } from 'vitest';
import { directionOf, format, isLocale } from './locale';

describe('i18n helpers', () => {
  it('fills placeholders and leaves unknown ones', () => {
    expect(format('{count} views', { count: 12 })).toBe('12 views');
    expect(format('{a} {b}', { a: 'x' })).toBe('x {b}');
  });

  it('knows the locales and their direction', () => {
    expect(isLocale('ar')).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(directionOf('ar')).toBe('rtl');
  });
});
