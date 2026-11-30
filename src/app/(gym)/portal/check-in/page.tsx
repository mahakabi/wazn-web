import { CheckInDesk } from '@/features/portal/components/check-in-desk';
import { PageHeader } from '@/features/portal/components/page-header';
import { requirePermission } from '@/features/portal/lib/portal-session';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function CheckInPage() {
  await requirePermission('CHECK_IN');
  const { t, locale } = await getDictionary();
  return (
    <>
      <PageHeader title={t.portal.checkIn.title} subtitle={t.portal.checkIn.subtitle} />
      <CheckInDesk t={t} locale={locale} />
    </>
  );
}
