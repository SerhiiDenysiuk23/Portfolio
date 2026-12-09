import type { Metadata } from 'next';
import CvDocument from '@/components/cv/CvDocument';
import { requireAdmin } from '@/lib/auth-guard';
import { getCvExperiences, getCvProjects, getProfile } from '@/lib/data';

// Admin-only version of the CV *with* the phone number, for saving as PDF
// (Ctrl+P -> "Save as PDF"). Lives in the (cv) group so it uses the CV
// stylesheet; the auth check makes it render on every request.

export async function generateMetadata(): Promise<Metadata> {
  const { fullName } = await getProfile();
  return { title: `${fullName} - CV`, robots: { index: false, follow: false } };
}

export default async function CvPrintPage() {
  await requireAdmin();
  const [profile, experiences, projects] = await Promise.all([getProfile(), getCvExperiences(), getCvProjects()]);
  return <CvDocument profile={profile} experiences={experiences} projects={projects} showPhone />;
}
