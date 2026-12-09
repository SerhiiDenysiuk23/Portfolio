import type { Metadata } from 'next';
import CvDocument from '@/components/cv/CvDocument';
import { getCvExperiences, getCvProjects, getProfile } from '@/lib/data';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { fullName } = await getProfile();
  // Also used by the browser as the default file name when saving the CV as PDF.
  return { title: `${fullName} - CV` };
}

/** Public CV. No phone number here; the PDF version is /cv/print (admin only). */
export default async function CvPage() {
  const [profile, experiences, projects] = await Promise.all([getProfile(), getCvExperiences(), getCvProjects()]);
  return <CvDocument profile={profile} experiences={experiences} projects={projects} showPhone={false} />;
}
