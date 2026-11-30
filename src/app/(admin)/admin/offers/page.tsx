import { ActionButton } from '@/components/ui/action-button';
import { Card } from '@/components/ui/card';
import { Chip, type ChipTone } from '@/components/ui/chip';
import { Table, Td, Th } from '@/components/ui/table';
import { reviewOffer } from '@/features/admin/api/admin-actions';
import { getAdminOffers } from '@/features/admin/api/admin-api';
import { FilterTabs } from '@/features/admin/components/filter-tabs';
import { type OfferStatus } from '@/features/portal/api/portal-types';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { PageHeader } from '@/features/portal/components/page-header';
import { formatDate, formatInt } from '@/features/portal/lib/format';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { format } from '@/lib/i18n/locale';

const STATUSES: readonly OfferStatus[] = ['PENDING_REVIEW', 'LIVE', 'ENDED', 'REJECTED'];
const TONE: Record<OfferStatus, ChipTone> = {
  PENDING_REVIEW: 'warning',
  SCHEDULED: 'neutral',
  LIVE: 'mint',
  ENDED: 'muted',
  REJECTED: 'danger',
};

export default async function OffersPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ status?: string }>;
}) {
  const { status: raw } = await searchParams;
  const status = STATUSES.find((value) => value === raw) ?? 'PENDING_REVIEW';
  const [{ t, locale }, offers] = await Promise.all([getDictionary(), getAdminOffers(status)]);
  const o = t.admin.offers;
  const labels = t.portal.pricing;
  const errors = t.errors as Readonly<Record<string, string>>;

  return (
    <>
      <PageHeader title={o.title} subtitle={o.subtitle} />
      <FilterTabs
        active={status}
        items={STATUSES.map((value) => ({
          value,
          label: labels.offerStatus[value],
          href: `/admin/offers?status=${value}`,
        }))}
      />
      <Card className="overflow-hidden">
        {offers.length === 0 ? (
          <p className="px-6 py-10 text-sm text-ink-3">{o.empty}</p>
        ) : (
          <Table
            minWidth={900}
            head={
              <>
                <Th>{t.admin.prices.gym}</Th>
                <Th>{o.plan}</Th>
                <Th>{o.offer}</Th>
                <Th>{o.window}</Th>
                <Th>{o.source}</Th>
                <Th />
              </>
            }
          >
            {offers.map((offer) => (
              <tr key={offer.id}>
                <Td>
                  <span className="font-medium">{offer.gymNameEn}</span>
                  <span className="block text-xs text-ink-3">{offer.branchDistrict}</span>
                </Td>
                <Td>
                  {monthsLabel(t, offer.planMonths)}
                  <span className="num block text-xs text-ink-3">
                    {formatInt(offer.planPrice)} {t.common.sar}
                  </span>
                </Td>
                <Td>
                  <span className="font-medium">{offer.title}</span>
                  <span className="num block text-xs">
                    <b>
                      {formatInt(offer.price)} {t.common.sar}
                    </b>{' '}
                    <span className="text-ink-3">
                      {format(labels.was, { price: formatInt(offer.wasPrice) })} ·{' '}
                      {format(labels.off, { percent: offer.percentOff })}
                    </span>
                  </span>
                </Td>
                <Td className="text-ink-2">
                  {formatDate(offer.startsAt, locale, true)} →{' '}
                  {formatDate(offer.endsAt, locale, true)}
                </Td>
                <Td className="text-ink-2">
                  {offer.source?.startsWith('ai:') === true ? (
                    <Chip tone="neutral">AI · {offer.source.slice(3)}</Chip>
                  ) : (
                    (offer.source ?? '—')
                  )}
                </Td>
                <Td>
                  {offer.status === 'PENDING_REVIEW' ? (
                    <div className="flex justify-end gap-2">
                      <ActionButton
                        action={reviewOffer.bind(null, offer.id, 'approve')}
                        label={o.approve}
                        variant="primary"
                        errors={errors}
                      />
                      <ActionButton
                        action={reviewOffer.bind(null, offer.id, 'reject')}
                        label={o.reject}
                        confirm={o.confirmReject}
                        variant="danger"
                        errors={errors}
                      />
                    </div>
                  ) : (
                    <Chip tone={TONE[offer.status]}>{labels.offerStatus[offer.status]}</Chip>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
