import { type ReactNode } from 'react';
import { MemberHeader } from '@/features/member/components/member-header';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { hasSession } from '@/lib/session/session';

export default async function MemberLayout({ children }: { readonly children: ReactNode }) {
  const [{ t, locale }, signedIn] = await Promise.all([getDictionary(), hasSession()]);
  return (
    <div className="min-h-dvh bg-canvas">
      <MemberHeader t={t} locale={locale} signedIn={signedIn} />
      {children}
    </div>
  );
}
