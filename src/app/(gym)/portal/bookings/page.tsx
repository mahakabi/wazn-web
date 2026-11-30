import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { getBookings } from '@/features/portal/api/portal-api';
import { BOOKING_FILTERS, type BookingStatus } from '@/features/portal/api/portal-types';
import { BookingsTable } from '@/features/portal/components/bookings-table';
import { ExportCsvButton } from '@/features/portal/components/export-csv-button';
import { PageHeader } from '@/features/portal/components/page-header';
import { requirePermission } from '@/features/portal/lib/portal-session';
import { getDictionary } from '@/lib/i18n/get-dictionary';

function parseStatus(value: string | undefined): BookingStatus | null {
  return BOOKING_FILTERS.find((status) => status === value) ?? null;
}

export default async function BookingsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ status?: string }>;
}) {
  const context = await requirePermission('VIEW_BOOKINGS');
  const status = parseStatus((await searchParams).status);
  const [{ t, locale }, bookings] = await Promise.all([getDictionary(), getBookings(status)]);
  const b = t.portal.bookings;
  const tabs: { label: string; value: BookingStatus | null }[] = [
    { label: b.all, value: null },
    ...BOOKING_FILTERS.map((value) => ({ label: t.portal.status[value], value })),
  ];

  return (
    <>
      <PageHeader
        title={b.title}
        actions={<ExportCsvButton bookings={bookings} label={b.exportCsv} />}
      />
      <nav aria-label={b.status} className="mb-4 flex flex-wrap gap-1">
        {tabs.map((tab) => {
          const active = tab.value === status;
          return (
            <Link
              key={tab.label}
              href={
                tab.value === null ? '/portal/bookings' : `/portal/bookings?status=${tab.value}`
              }
              aria-current={active ? 'page' : undefined}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${active ? 'bg-obsidian text-on-dark' : 'text-ink-2 hover:bg-raised'}`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
      <Card className="overflow-hidden">
        {bookings.length === 0 ? (
          <p className="px-6 py-12 text-center text-ink-3">{b.empty}</p>
        ) : (
          <BookingsTable
            bookings={bookings}
            t={t}
            locale={locale}
            showBranch={context.access.branchId === null}
          />
        )}
      </Card>
    </>
  );
}
