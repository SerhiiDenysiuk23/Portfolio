import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth-guard';
import { emptyProjectFormValues } from '@/lib/admin/schemas';
import ProjectForm from '@/components/admin/ProjectForm';
import { createProject } from '../actions';

export const metadata: Metadata = { title: 'New project' };

export default async function NewProjectPage() {
  await requireAdmin();

  return (
    <>
      <h1>New project</h1>
      <ProjectForm action={createProject} initialValues={emptyProjectFormValues} />
    </>
  );
}
