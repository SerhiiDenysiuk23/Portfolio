import type { Metadata } from 'next';
import CvDocument from '@/components/cv/CvDocument';
import StatsTracker from '@/components/StatsTracker';
import { getCvExperiences, getCvProjects, getProfile } from '@/lib/data';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { fullName } = await getProfile();
  // Also used by the browser as the default file name when saving the CV as PDF.
  return { title: `${fullName} - CV` };
}

/** CV page without the phone number; /cv/print adds it for the PDF. */
export default async function CvPage() {
  const [profile, experiences, projects] = await Promise.all([getProfile(), getCvExperiences(), getCvProjects()]);
  return (
    <>
      <StatsTracker />
      <CvDocument profile={profile} experiences={experiences} projects={projects} showPhone={false} />
    </>
  );
}
