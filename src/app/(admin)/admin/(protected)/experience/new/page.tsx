import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth-guard';
import { emptyExperienceFormValues } from '@/lib/admin/schemas';
import ExperienceForm from '@/components/admin/ExperienceForm';
import { createExperience } from '../actions';

export const metadata: Metadata = { title: 'New experience' };

export default async function NewExperiencePage() {
  await requireAdmin();

  return (
    <>
      <h1>New experience</h1>
      <ExperienceForm action={createExperience} initialValues={emptyExperienceFormValues} />
    </>
  );
}
