import Link from 'next/link';
import { ActionButton } from '@/components/ui/action-button';
import { ActionForm } from '@/components/ui/action-form';
import { Card } from '@/components/ui/card';
import { Chip, type ChipTone } from '@/components/ui/chip';
import { Field, Input } from '@/components/ui/field';
import { approvePartnerRequest, setPartnerRequestStatus } from '@/features/admin/api/admin-actions';
import { getPartnerRequests } from '@/features/admin/api/admin-api';
import { type PartnerRequestStatus } from '@/features/admin/api/admin-types';
import { FilterTabs } from '@/features/admin/components/filter-tabs';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate } from '@/features/portal/lib/format';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';

const STATUSES: readonly PartnerRequestStatus[] = ['NEW', 'CONTACTED', 'APPROVED', 'REJECTED'];
const TONE: Record<PartnerRequestStatus, ChipTone> = {
  NEW: 'warning',
  CONTACTED: 'neutral',
  APPROVED: 'mint',
  REJECTED: 'muted',
};

export default async function PartnersPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ status?: string }>;
}) {
  const { status: raw } = await searchParams;
  const status = STATUSES.find((value) => value === raw) ?? null;
  const [{ t, locale }, requests] = await Promise.all([
    getDictionary(),
    getPartnerRequests(status),
  ]);
  const p = t.admin.partners;
  const errors = t.errors as Readonly<Record<string, string>>;

  return (
    <>
      <PageHeader title={p.title} subtitle={p.subtitle} />
      <FilterTabs
        active={status ?? 'ALL'}
        items={[
          { value: 'ALL', label: p.filters.ALL, href: '/admin/partners' },
          ...STATUSES.map((value) => ({
            value,
            label: p.filters[value],
            href: `/admin/partners?status=${value}`,
          })),
        ]}
      />
      {requests.length === 0 ? (
        <p className="text-sm text-ink-3">{p.empty}</p>
      ) : (
        <div className="flex flex-col gap-4">
          {requests.map((request) => {
            const open = request.status === 'NEW' || request.status === 'CONTACTED';
            return (
              <Card key={request.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-lg font-semibold">
                      {request.gymName}
                      <Chip tone={TONE[request.status]}>{p.filters[request.status]}</Chip>
                    </p>
                    <p className="mt-1 text-sm text-ink-2">
                      {request.contactName} · {request.city} ·{' '}
                      {format(p.branches, { count: request.branchCount })} ·{' '}
                      {formatDate(request.createdAt, locale)}
                    </p>
                    <p className="num mt-1 text-sm" dir="ltr">
                      <a
                        className="text-brand-text hover:underline"
                        href={`mailto:${request.email}`}
                      >
                        {request.email}
                      </a>
                      {' · '}
                      <a className="text-brand-text hover:underline" href={`tel:${request.phone}`}>
                        {request.phone}
                      </a>
                    </p>
                    {request.message ? (
                      <p className="mt-3 max-w-2xl rounded-md bg-raised px-3 py-2 text-sm text-ink-2">
                        {request.message}
                      </p>
                    ) : null}
                  </div>
                  {open ? (
                    <div className="flex gap-2">
                      {request.status === 'NEW' ? (
                        <ActionButton
                          action={setPartnerRequestStatus.bind(null, request.id, 'CONTACTED')}
                          label={p.markContacted}
                          errors={errors}
                        />
                      ) : null}
                      <ActionButton
                        action={setPartnerRequestStatus.bind(null, request.id, 'REJECTED')}
                        label={p.reject}
                        confirm={p.confirmReject}
                        variant="danger"
                        errors={errors}
                      />
                    </div>
                  ) : request.gymId ? (
                    <Link
                      href="/admin/gyms"
                      className="text-sm font-medium text-brand-text hover:underline"
                    >
                      {p.openGyms} →
                    </Link>
                  ) : null}
                </div>
                {open ? (
                  <details className="mt-4 border-t border-line pt-4">
                    <summary className="cursor-pointer text-sm font-semibold text-brand-text">
                      {p.approve}
                    </summary>
                    <ActionForm
                      action={approvePartnerRequest.bind(null, request.id)}
                      submitLabel={p.approve}
                      successMessage={p.approved}
                      errors={errors}
                      className="mt-4 max-w-2xl"
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field label={p.nameEn} htmlFor={`en-${request.id}`}>
                          <Input
                            id={`en-${request.id}`}
                            name="nameEn"
                            defaultValue={request.gymName}
                            required
                          />
                        </Field>
                        <Field label={p.nameAr} htmlFor={`ar-${request.id}`}>
                          <Input id={`ar-${request.id}`} name="nameAr" dir="rtl" required />
                        </Field>
                        <Field label={p.ownerName} htmlFor={`on-${request.id}`}>
                          <Input
                            id={`on-${request.id}`}
                            name="ownerName"
                            defaultValue={request.contactName}
                            required
                          />
                        </Field>
                        <Field label={p.ownerEmail} htmlFor={`oe-${request.id}`}>
                          <Input
                            id={`oe-${request.id}`}
                            name="ownerEmail"
                            type="email"
                            defaultValue={request.email}
                            dir="ltr"
                            required
                          />
                        </Field>
                        <Field
                          label={p.commission}
                          htmlFor={`cr-${request.id}`}
                          hint={p.commissionHint}
                        >
                          <Input
                            id={`cr-${request.id}`}
                            name="commissionPercent"
                            inputMode="decimal"
                            placeholder="10"
                            dir="ltr"
                          />
                        </Field>
                      </div>
                    </ActionForm>
                  </details>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
