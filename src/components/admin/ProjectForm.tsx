'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Checkbox, Field, FormMessages } from './Field';
import { initialFormState, type FormState } from '@/lib/admin/form-state';
import type { ProjectFormValues } from '@/lib/admin/schemas';
import { PROJECT_KINDS, PROJECT_KIND_LABELS } from '@/lib/project-kinds';

type Action = (prev: FormState<ProjectFormValues>, formData: FormData) => Promise<FormState<ProjectFormValues>>;

const ACCEPTED_IMAGES = 'image/png,image/jpeg,image/webp,image/avif,image/gif';

export default function ProjectForm({ action, initialValues }: { action: Action; initialValues: ProjectFormValues }) {
  const [state, formAction, pending] = useActionState(action, initialFormState<ProjectFormValues>());
  const values = state.values ?? initialValues;
  const errors = state.fieldErrors ?? {};

  return (
    // Re-mount on every response so inputs show the submitted values after a validation error.
    <form key={state.attempt} action={formAction} className="form">
      <FormMessages error={state.error} />

      <Field label="Name" error={errors.name}>
        <input name="name" defaultValue={values.name} required maxLength={100} />
      </Field>

      <Field label="Description" error={errors.description}>
        <textarea name="description" defaultValue={values.description} required maxLength={2000} rows={5} />
      </Field>

      <div className="form__row">
        <Field label="Start date" error={errors.startDate}>
          <input type="date" name="startDate" defaultValue={values.startDate} />
        </Field>
        <Field label="End date" error={errors.endDate} hint="Empty = ongoing (shown as “present”)">
          <input type="date" name="endDate" defaultValue={values.endDate} />
        </Field>
      </div>

      <div className="form__row">
        <Field label="GitHub link" error={errors.githubLink}>
          <input type="url" name="githubLink" defaultValue={values.githubLink} placeholder="https://github.com/..." />
        </Field>
        <Field label="Deploy link" error={errors.deployLink}>
          <input type="url" name="deployLink" defaultValue={values.deployLink} placeholder="https://..." />
        </Field>
      </div>

      <Field label="Stack" error={errors.stack} hint="Comma-separated, e.g. React, TypeScript, SCSS">
        <input name="stack" defaultValue={values.stack} />
      </Field>

      <Field label="Type" error={errors.kind} hint="Label on the portfolio card; groups the smaller cards">
        <select name="kind" defaultValue={values.kind}>
          <option value="">Not set</option>
          {PROJECT_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {PROJECT_KIND_LABELS[kind]}
            </option>
          ))}
        </select>
      </Field>

      <fieldset className="form__group">
        <legend>Screenshot</legend>
        {values.screenshotUrl && (
          <div className="screenshot-preview">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin-only preview */}
            <img src={values.screenshotUrl} alt="Current screenshot" />
            <Checkbox label="Remove current screenshot" name="removeScreenshot" defaultChecked={false} />
          </div>
        )}
        <input type="hidden" name="currentScreenshotUrl" value={values.screenshotUrl ?? ''} />
        <Field
          label={values.screenshotUrl ? 'Replace with' : 'Upload'}
          error={errors.screenshot}
          hint="PNG, JPEG, WebP, AVIF or GIF, up to 4 MB"
        >
          <input type="file" name="screenshot" accept={ACCEPTED_IMAGES} />
        </Field>
      </fieldset>

      <div className="form__checkboxes">
        <Checkbox label="Published on the site" name="published" defaultChecked={values.published} />
        <Checkbox label="Featured (large card on the portfolio)" name="featured" defaultChecked={values.featured} />
      </div>

      <fieldset className="form__group">
        <legend>CV</legend>
        <div className="form__checkboxes">
          <Checkbox label="Show in CV" name="showInCv" defaultChecked={values.showInCv} />
          <Checkbox label="Compact (one line under “Earlier”)" name="cvCompact" defaultChecked={values.cvCompact} />
        </div>
        <Field
          label="CV description"
          error={errors.cvDescription}
          hint="Shorter text for the CV; empty = use the description above. For compact entries a few words, e.g. “freelance redesign”."
        >
          <textarea name="cvDescription" defaultValue={values.cvDescription} rows={3} maxLength={500} />
        </Field>
      </fieldset>

      <div className="form__actions">
        <button type="submit" className="button button--primary" disabled={pending}>
          {pending ? 'Saving…' : 'Save project'}
        </button>
        <Link href="/admin/projects" className="button">
          Cancel
        </Link>
      </div>
    </form>
  );
}
