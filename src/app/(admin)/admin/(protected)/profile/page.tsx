import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth-guard';
import { getProfileFormValues } from '@/lib/admin/queries';
import ProfileForm from '@/components/admin/ProfileForm';
import { updateProfile } from './actions';

export const metadata: Metadata = { title: 'Profile' };

export default async function AdminProfilePage() {
  await requireAdmin();
  const values = await getProfileFormValues();

  return (
    <>
      <h1>Profile</h1>
      <p className="muted">Everything on the site and in the CV that isn&apos;t a project.</p>
      <ProfileForm action={updateProfile} initialValues={values} />
    </>
  );
}
