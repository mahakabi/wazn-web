import 'server-only';
import { cookies } from 'next/headers';
import { ar } from './dictionaries/ar';
import { type Dictionary, en } from './dictionaries/en';
import { DEFAULT_LOCALE, isLocale, type Locale, LOCALE_COOKIE } from './locale';

const DICTIONARIES: Record<Locale, Dictionary> = { en, ar };

export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export async function getDictionary(): Promise<{ locale: Locale; t: Dictionary }> {
  const locale = await getLocale();
  return { locale, t: DICTIONARIES[locale] };
}
