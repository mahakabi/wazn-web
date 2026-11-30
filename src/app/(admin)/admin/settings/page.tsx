import { ActionForm } from '@/components/ui/action-form';
import { Card } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/field';
import { saveSettings } from '@/features/admin/api/admin-actions';
import { getAdminSettings } from '@/features/admin/api/admin-api';
import { rateToPercent } from '@/features/admin/lib/rate';
import { PageHeader } from '@/features/portal/components/page-header';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function SettingsPage() {
  const [{ t }, settings] = await Promise.all([getDictionary(), getAdminSettings()]);
  const s = t.admin.settings;
  return (
    <>
      <PageHeader title={s.title} subtitle={s.subtitle} />
      <Card className="max-w-xl p-6">
        <ActionForm
          action={saveSettings}
          submitLabel={s.save}
          successMessage={s.saved}
          errors={t.errors as Readonly<Record<string, string>>}
        >
          <Field label={s.commission} htmlFor="set-commission" hint={s.commissionHint}>
            <Input
              id="set-commission"
              name="commissionPercent"
              inputMode="decimal"
              defaultValue={rateToPercent(settings.defaultCommissionRate)}
              required
              dir="ltr"
            />
          </Field>
          <Field label={s.codeValidity} htmlFor="set-validity" hint={s.codeValidityHint}>
            <Input
              id="set-validity"
              name="codeValidityDays"
              type="number"
              min={1}
              max={60}
              defaultValue={settings.codeValidityDays}
              required
              dir="ltr"
            />
          </Field>
          <Field label={s.freshness} htmlFor="set-freshness" hint={s.freshnessHint}>
            <Input
              id="set-freshness"
              name="priceFreshnessDays"
              type="number"
              min={1}
              max={365}
              defaultValue={settings.priceFreshnessDays}
              required
              dir="ltr"
            />
          </Field>
        </ActionForm>
      </Card>
    </>
  );
}
