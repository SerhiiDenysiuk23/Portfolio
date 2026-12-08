import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth-guard';
import { getProjectFormValues } from '@/lib/admin/queries';
import ProjectForm from '@/components/admin/ProjectForm';
import { updateProject } from '../actions';

export const metadata: Metadata = { title: 'Edit project' };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const values = await getProjectFormValues(id);
  if (!values) notFound();

  return (
    <>
      <h1>Edit “{values.name}”</h1>
      <ProjectForm action={updateProject.bind(null, id)} initialValues={values} />
    </>
  );
}
