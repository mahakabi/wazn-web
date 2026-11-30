'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { isLocale, LOCALE_COOKIE } from './locale';

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export async function setLocale(formData: FormData): Promise<void> {
  const value = formData.get('locale');
  if (typeof value !== 'string' || !isLocale(value)) return;
  (await cookies()).set(LOCALE_COOKIE, value, {
    path: '/',
    maxAge: ONE_YEAR_SECONDS,
    sameSite: 'lax',
  });
  revalidatePath('/', 'layout');
}
