'use client';

import { useActionState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { en } from '@/lib/i18n/dictionaries/en';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { errorMessage } from '@/lib/i18n/error-message';
import {
  type PartnerFormField,
  type PartnerFormState,
  submitPartnerRequest,
} from '../api/partner-actions';

const INITIAL: PartnerFormState = { status: 'idle' };

const CITY_VALUES = en.cities;

export function PartnerForm({ t }: { readonly t: Dictionary }) {
  const [state, action, pending] = useActionState(submitPartnerRequest, INITIAL);

  if (state.status === 'success') {
    return <Alert tone="success">{t.partner.success}</Alert>;
  }

  const invalid = (field: PartnerFormField): boolean =>
    state.status === 'error' && state.fields.includes(field);
  const props = (field: PartnerFormField) => ({
    id: `partner-${field}`,
    name: field,
    'aria-invalid': invalid(field),
  });

  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2" noValidate>
      <Field label={t.partner.gymName} htmlFor="partner-gymName">
        <Input {...props('gymName')} required autoComplete="organization" />
      </Field>
      <Field label={t.partner.contactName} htmlFor="partner-contactName">
        <Input {...props('contactName')} required autoComplete="name" />
      </Field>
      <Field label={t.partner.email} htmlFor="partner-email">
        <Input {...props('email')} type="email" required autoComplete="email" dir="ltr" />
      </Field>
      <Field label={t.partner.phone} htmlFor="partner-phone">
        <Input
          {...props('phone')}
          type="tel"
          required
          autoComplete="tel"
          dir="ltr"
          placeholder="05XXXXXXXX"
        />
      </Field>
      <Field label={t.partner.city} htmlFor="partner-city">
        <Select {...props('city')} required defaultValue="">
          <option value="" disabled>
            {t.partner.cityPlaceholder}
          </option>
          {Object.entries(t.cities).map(([key, name]) => (
            // The English name is what the API stores, whatever the UI language.
            <option key={key} value={CITY_VALUES[key as keyof typeof CITY_VALUES]}>
              {name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t.partner.branchCount} htmlFor="partner-branchCount">
        <Input
          {...props('branchCount')}
          type="number"
          min={1}
          max={200}
          required
          defaultValue={1}
          dir="ltr"
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label={t.partner.message} htmlFor="partner-message">
          <Textarea {...props('message')} maxLength={1000} />
        </Field>
      </div>
      {state.status === 'error' ? (
        <div className="sm:col-span-2">
          <Alert tone="error">{errorMessage(t, state.code)}</Alert>
        </div>
      ) : null}
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending ? t.partner.sending : t.partner.submit}
        </Button>
      </div>
    </form>
  );
}
