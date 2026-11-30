import { ActionButton } from '@/components/ui/action-button';
import { ActionForm } from '@/components/ui/action-form';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Field, Input, Select } from '@/components/ui/field';
import { inviteStaff, removeStaff, updateStaff } from '@/features/portal/api/business-actions';
import { getPricing, getStaff } from '@/features/portal/api/portal-api';
import { type StaffRole } from '@/features/portal/api/portal-types';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate } from '@/features/portal/lib/format';
import { requirePermission } from '@/features/portal/lib/portal-session';
import { getDictionary } from '@/lib/i18n/get-dictionary';

const ROLES: readonly StaffRole[] = ['OWNER', 'BRANCH_MANAGER', 'FRONT_DESK'];

export default async function TeamPage() {
  await requirePermission('MANAGE_STAFF');
  const [{ t, locale }, staff, branches] = await Promise.all([
    getDictionary(),
    getStaff(),
    getPricing(),
  ]);
  const m = t.portal.team;
  const errors = t.errors as Readonly<Record<string, string>>;

  const branchOptions = (
    <>
      <option value="">{m.allBranches}</option>
      {branches.map((branch) => (
        <option key={branch.branchId} value={branch.branchId}>
          {branch.district}
        </option>
      ))}
    </>
  );

  return (
    <>
      <PageHeader title={m.title} subtitle={m.subtitle} />
      <div className="grid gap-8 xl:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-3">
          {staff.map((member) => (
            <Card key={member.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-semibold">
                    {member.name ?? member.email}
                    {member.isYou ? <Chip tone="dark">{m.you}</Chip> : null}
                  </p>
                  <p className="text-sm text-ink-2" dir="ltr">
                    {member.email}
                  </p>
                  <p className="mt-1 text-xs text-ink-3">
                    {t.portal.roles[member.role]} · {member.branchDistrict ?? m.allBranches} ·{' '}
                    {formatDate(member.createdAt, locale)}
                  </p>
                </div>
                {member.isYou ? null : (
                  <ActionButton
                    action={removeStaff.bind(null, member.id)}
                    label={m.remove}
                    confirm={m.confirmRemove}
                    variant="danger"
                    errors={errors}
                  />
                )}
              </div>
              {member.isYou ? null : (
                <ActionForm
                  action={updateStaff.bind(null, member.id)}
                  submitLabel={m.save}
                  successMessage={t.common.saved}
                  errors={errors}
                  submitVariant="secondary"
                  className="mt-4 border-t border-line pt-4"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label={m.role} htmlFor={`role-${member.id}`}>
                      <Select id={`role-${member.id}`} name="role" defaultValue={member.role}>
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {t.portal.roles[role]}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label={m.branch} htmlFor={`branch-${member.id}`}>
                      <Select
                        id={`branch-${member.id}`}
                        name="branchId"
                        defaultValue={member.branchId ?? ''}
                      >
                        {branchOptions}
                      </Select>
                    </Field>
                  </div>
                </ActionForm>
              )}
            </Card>
          ))}
        </div>

        <aside className="flex flex-col gap-6">
          <Card className="p-6">
            <h2 className="font-semibold">{m.invite}</h2>
            <p className="mt-1 text-sm text-ink-2">{m.inviteHint}</p>
            <ActionForm
              action={inviteStaff}
              submitLabel={m.add}
              pendingLabel={t.common.loading}
              successMessage={m.added}
              errors={errors}
              resetOnSuccess
              className="mt-5"
            >
              <Field label={m.name} htmlFor="invite-name">
                <Input id="invite-name" name="name" required minLength={2} maxLength={60} />
              </Field>
              <Field label={m.email} htmlFor="invite-email">
                <Input id="invite-email" name="email" type="email" required dir="ltr" />
              </Field>
              <Field label={m.role} htmlFor="invite-role">
                <Select id="invite-role" name="role" defaultValue="FRONT_DESK">
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {t.portal.roles[role]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={m.branch} htmlFor="invite-branch">
                <Select id="invite-branch" name="branchId" defaultValue="">
                  {branchOptions}
                </Select>
              </Field>
            </ActionForm>
          </Card>
          <Card className="p-6">
            <dl className="flex flex-col gap-3 text-sm">
              {ROLES.map((role) => (
                <div key={role}>
                  <dt className="font-semibold">{t.portal.roles[role]}</dt>
                  <dd className="text-ink-2">{m.roleHelp[role]}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </aside>
      </div>
    </>
  );
}
