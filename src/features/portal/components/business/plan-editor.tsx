'use client';

import { ActionForm } from '@/components/ui/action-form';
import { Input } from '@/components/ui/field';
import { type ActionResult } from '@/lib/api/action-result';
import { type PortalPlan } from '../../api/portal-types';

export interface PlanEditorLabels {
  readonly price: string;
  readonly renewal: string;
  readonly joiningFee: string;
  readonly freezeDays: string;
  readonly refundDays: string;
  readonly save: string;
  readonly saved: string;
  readonly saving: string;
}

const FIELDS = ['price', 'renewalPrice', 'joiningFee', 'freezeDays', 'refundDays'] as const;

/** Inline editor for one plan's terms. Saving also confirms the prices. */
export function PlanEditor({
  plan,
  action,
  labels,
  errors,
}: {
  readonly plan: PortalPlan;
  readonly action: (
    previous: ActionResult<unknown> | null,
    formData: FormData,
  ) => Promise<ActionResult<unknown>>;
  readonly labels: PlanEditorLabels;
  readonly errors: Readonly<Record<string, string>>;
}) {
  const label: Record<(typeof FIELDS)[number], string> = {
    price: labels.price,
    renewalPrice: labels.renewal,
    joiningFee: labels.joiningFee,
    freezeDays: labels.freezeDays,
    refundDays: labels.refundDays,
  };
  return (
    <ActionForm
      action={action}
      submitLabel={labels.save}
      pendingLabel={labels.saving}
      successMessage={labels.saved}
      errors={errors}
      submitVariant="secondary"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 xl:grid-cols-3 2xl:grid-cols-5">
        {FIELDS.map((field) => (
          <label key={field} className="flex flex-col gap-1 text-xs font-medium text-ink-2">
            {label[field]}
            <Input
              name={field}
              type="number"
              inputMode="numeric"
              min={field === 'price' || field === 'renewalPrice' ? 1 : 0}
              defaultValue={plan[field]}
              required
              className="num !h-10"
              dir="ltr"
            />
          </label>
        ))}
      </div>
    </ActionForm>
  );
}
