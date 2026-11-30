import { getAdminGyms } from '@/features/admin/api/admin-api';
import { IntakeWorkbench } from '@/features/admin/components/intake-workbench';
import { riyadhDay } from '@/features/admin/lib/riyadh-day';
import { PageHeader } from '@/features/portal/components/page-header';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function IntakePage() {
  const [{ t, locale }, gyms] = await Promise.all([getDictionary(), getAdminGyms()]);
  const copy = t.admin.intake;
  return (
    <>
      <PageHeader title={copy.title} subtitle={copy.subtitle} />
      <IntakeWorkbench
        gyms={gyms
          .filter((gym) => gym.planCount > 0)
          .map((gym) => ({ id: gym.id, name: locale === 'ar' ? gym.nameAr : gym.nameEn }))}
        copy={copy}
        months={t.portal.months as Readonly<Record<string, string>>}
        sar={t.common.sar}
        errors={t.errors as Readonly<Record<string, string>>}
        today={riyadhDay(new Date().toISOString())}
      />
    </>
  );
}
