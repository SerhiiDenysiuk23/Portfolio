import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth-guard';
import { getExperienceFormValues } from '@/lib/admin/queries';
import ExperienceForm from '@/components/admin/ExperienceForm';
import { updateExperience } from '../actions';

export const metadata: Metadata = { title: 'Edit experience' };

export default async function EditExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const values = await getExperienceFormValues(id);
  if (!values) notFound();

  return (
    <>
      <h1>Edit “{values.company}”</h1>
      <ExperienceForm action={updateExperience.bind(null, id)} initialValues={values} />
    </>
  );
}
