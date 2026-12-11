'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Checkbox, Field, FormMessages } from './Field';
import { initialFormState, type FormState } from '@/lib/admin/form-state';
import type { ExperienceFormValues } from '@/lib/admin/schemas';

type Action = (prev: FormState<ExperienceFormValues>, formData: FormData) => Promise<FormState<ExperienceFormValues>>;

export default function ExperienceForm({
  action,
  initialValues,
}: {
  action: Action;
  initialValues: ExperienceFormValues;
}) {
  const [state, formAction, pending] = useActionState(action, initialFormState<ExperienceFormValues>());
  const values = state.values ?? initialValues;
  const errors = state.fieldErrors ?? {};

  return (
    // Re-mount on every response so inputs show the submitted values after a validation error.
    <form key={state.attempt} action={formAction} className="form">
      <FormMessages error={state.error} />

      <div className="form__row">
        <Field label="Company" error={errors.company}>
          <input name="company" defaultValue={values.company} required maxLength={100} />
        </Field>
        <Field label="Company note" error={errors.companyNote} hint="e.g. “outsourcing for Yembo”">
          <input name="companyNote" defaultValue={values.companyNote} maxLength={100} />
        </Field>
      </div>

      <div className="form__row">
        <Field label="Role" error={errors.role}>
          <input name="role" defaultValue={values.role} required maxLength={100} />
        </Field>
        <Field label="Employment" error={errors.employment} hint="e.g. “Full-time, office · Zhytomyr”, “Freelance”">
          <input name="employment" defaultValue={values.employment} maxLength={100} />
        </Field>
      </div>

      <div className="form__row">
        <Field label="Start date" error={errors.startDate}>
          <input type="date" name="startDate" defaultValue={values.startDate} />
        </Field>
        <Field label="End date" error={errors.endDate} hint="Empty = current job (shown as “present”)">
          <input type="date" name="endDate" defaultValue={values.endDate} />
        </Field>
      </div>

      <Field label="Description" error={errors.description} hint="One or two sentences about the company / product">
        <textarea name="description" defaultValue={values.description} rows={3} maxLength={1000} />
      </Field>

      <Field
        label="Achievements"
        error={errors.bullets}
        hint="One bullet per line. Start with **Bold lead-in:** to highlight the topic."
      >
        <textarea name="bullets" defaultValue={values.bullets} rows={12} />
      </Field>

      <Field label="Stack" error={errors.stack} hint="Comma-separated, shown as one line under the achievements">
        <input name="stack" defaultValue={values.stack} maxLength={500} />
      </Field>

      <div className="form__checkboxes">
        <Checkbox label="Show in CV" name="showInCv" defaultChecked={values.showInCv} />
      </div>

      <div className="form__actions">
        <button type="submit" className="button button--primary" disabled={pending}>
          {pending ? 'Saving…' : 'Save'}
        </button>
        <Link href="/admin/experience" className="button">
          Cancel
        </Link>
      </div>
    </form>
  );
}
