'use client';

import { useActionState, useState } from 'react';
import { Field, FormMessages } from './Field';
import { initialFormState, type FormState } from '@/lib/admin/form-state';
import type { ProfileFormValues } from '@/lib/admin/schemas';

type Action = (prev: FormState<ProfileFormValues>, formData: FormData) => Promise<FormState<ProfileFormValues>>;

export default function ProfileForm({ action, initialValues }: { action: Action; initialValues: ProfileFormValues }) {
  const [state, formAction, pending] = useActionState(action, initialFormState<ProfileFormValues>());
  const values = state.values ?? initialValues;
  const errors = state.fieldErrors ?? {};

  return (
    // Re-mount on every response so inputs (and row lists) reflect the submitted / saved values.
    <form key={state.attempt} action={formAction} className="form">
      <FormMessages error={state.error} success={state.success} />

      <fieldset className="form__group">
        <legend>General</legend>
        <div className="form__row">
          <Field label="Full name" error={errors.fullName}>
            <input name="fullName" defaultValue={values.fullName} required />
          </Field>
          <Field label="Location" error={errors.location}>
            <input name="location" defaultValue={values.location} required />
          </Field>
        </div>
        <Field label="About me (portfolio)" error={errors.about} hint="The paragraph after “Welcome,” on the main page">
          <textarea name="about" defaultValue={values.about} rows={5} required />
        </Field>
      </fieldset>

      <fieldset className="form__group">
        <legend>CV</legend>
        <Field label="Title" error={errors.cvTitle} hint="Shown under your name, e.g. Full-Stack Developer">
          <input name="cvTitle" defaultValue={values.cvTitle} required />
        </Field>
        <Field label="Availability" error={errors.cvAvailability} hint="Shown next to the location; optional">
          <input name="cvAvailability" defaultValue={values.cvAvailability} maxLength={150} />
        </Field>
        <Field label="Summary" error={errors.cvSummary} hint="Line breaks are kept">
          <textarea name="cvSummary" defaultValue={values.cvSummary} rows={5} required />
        </Field>
      </fieldset>

      <fieldset className="form__group">
        <legend>Contacts</legend>
        <div className="form__row">
          <Field label="Email" error={errors['contacts.email']}>
            <input type="email" name="contacts.email" defaultValue={values.contacts.email} required />
          </Field>
          <Field label="Phone" error={errors['contacts.phone']}>
            <input type="tel" name="contacts.phone" defaultValue={values.contacts.phone} required />
          </Field>
          <Field label="Telegram username" error={errors['contacts.telegram']}>
            <input name="contacts.telegram" defaultValue={values.contacts.telegram} required />
          </Field>
        </div>
        <div className="form__row">
          <Field label="LinkedIn URL" error={errors['contacts.linkedin']}>
            <input type="url" name="contacts.linkedin" defaultValue={values.contacts.linkedin} required />
          </Field>
          <Field label="GitHub URL" error={errors['contacts.github']}>
            <input type="url" name="contacts.github" defaultValue={values.contacts.github} required />
          </Field>
          <Field label="Portfolio URL" error={errors['contacts.website']}>
            <input type="url" name="contacts.website" defaultValue={values.contacts.website} required />
          </Field>
        </div>
      </fieldset>

      <fieldset className="form__group">
        <legend>CV skills</legend>
        <p className="muted">Each group is one line in the CV, e.g. “Frontend: React, TypeScript, …”.</p>
        <RowList
          rows={values.cvSkills}
          empty={{ name: '', items: '' }}
          addLabel="Add skill group"
          render={(row, index) => (
            <>
              <Field label="Group" error={errors[`cvSkills.${index}.name`]}>
                <input name="cvSkills.name" defaultValue={row.name} placeholder="Frontend" />
              </Field>
              <Field label="Skills (comma-separated)" error={errors[`cvSkills.${index}.items`]}>
                <input name="cvSkills.items" defaultValue={row.items} placeholder="React, TypeScript" />
              </Field>
            </>
          )}
        />
      </fieldset>

      <fieldset className="form__group">
        <legend>Portfolio skills</legend>
        <p className="muted">The FRONT-END / BACK-END tabs on the main page. One skill per line, in display order.</p>
        <div className="form__row">
          <Field label="Front-end" error={errors['skills.frontend']}>
            <textarea name="skills.frontend" defaultValue={values.skills.frontend} rows={12} />
          </Field>
          <Field label="Back-end" error={errors['skills.backend']}>
            <textarea name="skills.backend" defaultValue={values.skills.backend} rows={12} />
          </Field>
        </div>
      </fieldset>

      <fieldset className="form__group">
        <legend>Education</legend>
        <RowList
          rows={values.education}
          empty={{ institution: '', specialization: '', period: '' }}
          addLabel="Add education"
          render={(row, index) => (
            <>
              <Field label="Institution" error={errors[`education.${index}.institution`]}>
                <input name="education.institution" defaultValue={row.institution} />
              </Field>
              <Field label="Specialization" error={errors[`education.${index}.specialization`]}>
                <input name="education.specialization" defaultValue={row.specialization} />
              </Field>
              <Field label="Period" error={errors[`education.${index}.period`]}>
                <input name="education.period" defaultValue={row.period} placeholder="Sep 2020 - Present" />
              </Field>
            </>
          )}
        />
      </fieldset>

      <fieldset className="form__group">
        <legend>Languages</legend>
        <RowList
          rows={values.languages}
          empty={{ name: '', level: '' }}
          addLabel="Add language"
          render={(row, index) => (
            <>
              <Field label="Language" error={errors[`languages.${index}.name`]}>
                <input name="languages.name" defaultValue={row.name} />
              </Field>
              <Field label="Level" error={errors[`languages.${index}.level`]}>
                <input name="languages.level" defaultValue={row.level} placeholder="B2" />
              </Field>
            </>
          )}
        />
      </fieldset>

      <div className="form__actions">
        <button type="submit" className="button button--primary" disabled={pending}>
          {pending ? 'Saving…' : 'Save profile'}
        </button>
      </div>
    </form>
  );
}

/** Editable list of rows; inputs of each row share names, so the server reads them with getAll(). */
function RowList<Row>({
  rows,
  empty,
  addLabel,
  render,
}: {
  rows: Row[];
  empty: Row;
  addLabel: string;
  render: (row: Row, index: number) => React.ReactNode;
}) {
  const [items, setItems] = useState(() => rows.map((row, i) => ({ id: i, row })));
  const [nextId, setNextId] = useState(rows.length);

  return (
    <div className="row-list">
      {items.map((item, index) => (
        <div key={item.id} className="row-list__row">
          {render(item.row, index)}
          <button
            type="button"
            className="button button--small"
            aria-label="Remove row"
            onClick={() => setItems((current) => current.filter((other) => other.id !== item.id))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        className="button button--small"
        onClick={() => {
          setItems((current) => [...current, { id: nextId, row: empty }]);
          setNextId((id) => id + 1);
        }}
      >
        + {addLabel}
      </button>
    </div>
  );
}
