import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { bookPlan } from '@/features/member/api/member-actions';
import { getBranch, getMe } from '@/features/member/api/member-api';
import { BookForm } from '@/features/member/components/book-form';
import { gymName, sar } from '@/features/member/lib/format';
import { monthsLabel } from '@/features/portal/components/bookings-table';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function BookPage({
  params,
  searchParams,
}: {
  readonly params: Promise<{ planId: string }>;
  readonly searchParams: Promise<{ branch?: string }>;
}) {
  const [{ planId }, { branch: branchId }] = await Promise.all([params, searchParams]);
  if (!branchId) notFound();
  const [{ t, locale }, branch, me] = await Promise.all([
    getDictionary(),
    getBranch(branchId).catch(() => notFound()),
    getMe(),
  ]);
  const plan = branch.plans.find((item) => item.id === planId);
  if (!plan || !branch.bookable) notFound();
  const b = t.member.book;
  const total = plan.effectivePrice + plan.joiningFee;
  const row = 'flex items-baseline justify-between gap-4 py-2';

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      <Link
        href={`/gyms/${branch.gym.id}?branch=${branch.id}`}
        className="text-sm text-ink-2 hover:text-ink"
      >
        ← {gymName(branch.gym, locale)}
      </Link>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">{b.title}</h1>
      <p className="mt-1 max-w-2xl text-ink-2">{b.subtitle}</p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="p-6">
          <h2 className="mb-4 font-semibold">{b.yourDetails}</h2>
          <div className="max-w-md">
            <BookForm
              action={bookPlan.bind(null, plan.id)}
              name={me.name ?? ''}
              phone={me.phone ?? ''}
              errors={t.errors as Readonly<Record<string, string>>}
              labels={{
                name: b.name,
                phone: b.phone,
                phoneHint: b.phoneHint,
                submit: b.submit,
                loading: t.common.loading,
              }}
            />
          </div>
        </Card>

        <aside className="lg:sticky lg:top-24">
          <Card className="p-6">
            <h2 className="font-semibold">{b.summary}</h2>
            <p className="mt-1 text-sm text-ink-2">
              {gymName(branch.gym, locale)} · {branch.district}
            </p>
            <dl className="num mt-3 divide-y divide-line text-sm">
              <div className={row}>
                <dt className="text-ink-2">{b.plan}</dt>
                <dd>{monthsLabel(t, plan.months)}</dd>
              </div>
              <div className={row}>
                <dt className="text-ink-2">{b.price}</dt>
                <dd>
                  {sar(plan.effectivePrice)} {t.common.sar}
                </dd>
              </div>
              <div className={row}>
                <dt className="text-ink-2">{b.joiningFee}</dt>
                <dd>
                  {sar(plan.joiningFee)} {t.common.sar}
                </dd>
              </div>
              <div className={`${row} pt-3`}>
                <dt className="font-semibold">{b.total}</dt>
                <dd className="text-xl font-bold">
                  {sar(total)} {t.common.sar}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-ink-3">{b.noFees}</p>
          </Card>
        </aside>
      </div>
    </main>
  );
}
