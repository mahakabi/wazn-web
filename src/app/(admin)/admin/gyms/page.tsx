import { ActionForm } from '@/components/ui/action-form';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip, type ChipTone } from '@/components/ui/chip';
import { Field, Input, Select } from '@/components/ui/field';
import { addBranch, updateGym } from '@/features/admin/api/admin-actions';
import { linkGymPlaces } from '@/features/admin/api/discovery-actions';
import { ActionButton } from '@/components/ui/action-button';
import { getAdminGyms, getDiscoveryRuns } from '@/features/admin/api/admin-api';
import { type GymStatus } from '@/features/admin/api/admin-types';
import { rateToPercent } from '@/features/admin/lib/rate';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatInt } from '@/features/portal/lib/format';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';
import { mediaUrl } from '@/lib/media-url';

const STATUSES: readonly GymStatus[] = ['PARTNER', 'LISTED', 'DRAFT'];
const TONE: Record<GymStatus, ChipTone> = { PARTNER: 'mint', LISTED: 'neutral', DRAFT: 'muted' };

export default async function GymsPage() {
  const [{ t, locale }, gyms, discovery] = await Promise.all([
    getDictionary(),
    getAdminGyms(),
    getDiscoveryRuns().catch(() => null),
  ]);
  const placesEnabled = discovery?.placesEnabled === true;
  const g = t.admin.gyms;
  const errors = t.errors as Readonly<Record<string, string>>;

  return (
    <>
      <PageHeader title={g.title} subtitle={g.subtitle} />
      <div className="flex flex-col gap-3">
        {gyms.map((gym) => (
          <Card key={gym.id} className="p-5">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar
                name={locale === 'ar' ? gym.nameAr : gym.nameEn}
                seed={gym.id}
                src={mediaUrl(gym.logoUrl)}
                className="h-12 w-12 text-lg"
              />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {locale === 'ar' ? gym.nameAr : gym.nameEn}
                  <Chip tone={TONE[gym.status]}>{g.statuses[gym.status]}</Chip>
                  {gym.stalePlans > 0 ? (
                    <Chip tone="warning">{format(g.stale, { count: gym.stalePlans })}</Chip>
                  ) : null}
                </p>
                <p className="num mt-1 text-sm text-ink-2">
                  {gym.cities.join(' · ') || '—'} · {g.branches} {formatInt(gym.branchCount)} ·{' '}
                  {g.plans} {formatInt(gym.planCount)} · {g.staff} {formatInt(gym.staffCount)} ·{' '}
                  {g.followers} {formatInt(gym.followers)} · {g.commission}{' '}
                  {gym.commissionRate === null ? g.defaultRate : rateToPercent(gym.commissionRate)}
                </p>
              </div>
              {placesEnabled ? (
                <ActionButton
                  action={linkGymPlaces.bind(null, gym.id)}
                  label={g.linkPlaces}
                  pendingLabel={g.linking}
                  success={g.linked}
                  errors={errors}
                />
              ) : (
                <span className="inline-flex flex-col items-end gap-1 text-end">
                  <Button size="sm" variant="secondary" disabled>
                    {g.linkPlaces}
                  </Button>
                  <span className="max-w-60 text-xs text-ink-3">{g.placesOff}</span>
                </span>
              )}
            </div>
            <details className="mt-4 border-t border-line pt-4">
              <summary className="cursor-pointer text-sm font-semibold text-brand-text">
                {g.manage}
              </summary>
              <div className="mt-4 grid gap-8 lg:grid-cols-2">
                <ActionForm
                  action={updateGym.bind(null, gym.id)}
                  submitLabel={g.save}
                  successMessage={t.common.saved}
                  errors={errors}
                  submitVariant="secondary"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <Field label={g.status} htmlFor={`st-${gym.id}`} hint={g.statusHelp}>
                      <Select id={`st-${gym.id}`} name="status" defaultValue={gym.status}>
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {g.statuses[status]}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field
                      label={g.commission}
                      htmlFor={`cm-${gym.id}`}
                      hint={t.admin.partners.commissionHint}
                    >
                      <Input
                        id={`cm-${gym.id}`}
                        name="commissionPercent"
                        inputMode="decimal"
                        defaultValue={
                          gym.commissionRate === null ? '' : rateToPercent(gym.commissionRate)
                        }
                        dir="ltr"
                      />
                    </Field>
                  </div>
                </ActionForm>
                <div>
                  <h3 className="mb-3 text-sm font-semibold">{g.addBranch}</h3>
                  <ActionForm
                    action={addBranch.bind(null, gym.id)}
                    submitLabel={g.add}
                    successMessage={g.added}
                    errors={errors}
                    resetOnSuccess
                    submitVariant="secondary"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <Field label={g.district} htmlFor={`d-${gym.id}`}>
                        <Input id={`d-${gym.id}`} name="district" required />
                      </Field>
                      <Field label={g.city} htmlFor={`c-${gym.id}`}>
                        <Input
                          id={`c-${gym.id}`}
                          name="city"
                          defaultValue={gym.cities[0] ?? ''}
                          required
                        />
                      </Field>
                      <Field label={g.gender} htmlFor={`g-${gym.id}`}>
                        <Select id={`g-${gym.id}`} name="gender" defaultValue="MIXED">
                          <option value="MEN">{t.portal.pricing.genders.MEN}</option>
                          <option value="WOMEN">{t.portal.pricing.genders.WOMEN}</option>
                          <option value="MIXED">{t.portal.pricing.genders.MIXED}</option>
                        </Select>
                      </Field>
                      <div className="grid grid-cols-2 gap-2">
                        <Field label={g.lat} htmlFor={`la-${gym.id}`}>
                          <Input
                            id={`la-${gym.id}`}
                            name="lat"
                            inputMode="decimal"
                            placeholder="24.71"
                            dir="ltr"
                            required
                          />
                        </Field>
                        <Field label={g.lng} htmlFor={`ln-${gym.id}`}>
                          <Input
                            id={`ln-${gym.id}`}
                            name="lng"
                            inputMode="decimal"
                            placeholder="46.67"
                            dir="ltr"
                            required
                          />
                        </Field>
                      </div>
                    </div>
                  </ActionForm>
                </div>
              </div>
            </details>
          </Card>
        ))}
      </div>
    </>
  );
}
