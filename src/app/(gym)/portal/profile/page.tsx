import { getProfile } from '@/features/portal/api/portal-api';
import { PageHeader } from '@/features/portal/components/page-header';
import { ProfileEditor } from '@/features/portal/components/profile-editor';
import { requirePermission } from '@/features/portal/lib/portal-session';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function ProfilePage() {
  const context = await requirePermission('VIEW_OVERVIEW');
  const [{ t, locale }, profile] = await Promise.all([getDictionary(), getProfile()]);
  return (
    <>
      <PageHeader title={t.portal.profile.title} subtitle={t.portal.profile.subtitle} />
      <ProfileEditor
        initial={profile}
        canEdit={context.permissions.includes('MANAGE_PROFILE')}
        t={t}
        locale={locale}
      />
    </>
  );
}
