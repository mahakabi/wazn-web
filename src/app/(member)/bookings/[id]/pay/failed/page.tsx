import Link from 'next/link';
import { Alert } from '@/components/ui/alert';
import { buttonClass } from '@/components/ui/button';
import { getDictionary } from '@/lib/i18n/get-dictionary';

/** Shown when a Moyasar payment came back unpaid, or could not be matched to the booking. */
export default async function PayFailedPage({
  params,
  searchParams,
}: {
  readonly params: Promise<{ id: string }>;
  readonly searchParams: Promise<{ code?: string; message?: string }>;
}) {
  const [{ id: bookingId }, query, { t }] = await Promise.all([
    params,
    searchParams,
    getDictionary(),
  ]);
  const p = t.member.pay;
  const errors = t.errors as Readonly<Record<string, string>>;
  const reason = query.code ? (errors[query.code] ?? errors.UNKNOWN ?? query.code) : null;

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-5 px-4 pb-20 pt-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">{p.notCompleted}</h1>
      <Alert tone="warning">
        {reason ?? p.notCompletedBody}
        {query.message ? <span className="mt-1 block text-xs">{query.message}</span> : null}
      </Alert>
      <Link
        href={`/bookings/${bookingId}/pay`}
        className={buttonClass('primary', 'md', 'self-start')}
      >
        {p.tryAgain}
      </Link>
    </main>
  );
}
