import type { Metadata } from 'next';
import CvDocument from '@/components/cv/CvDocument';
import { getCvExperiences, getCvProjects, getProfile } from '@/lib/data';
import { cvFileName } from '@/lib/format';

// The CV *with* the phone number, for saving as PDF. The portfolio's "CV" link
// prints this page from a hidden iframe. The phone is public anyway (portfolio
// footer); this page is only kept out of search results.

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { fullName, cvTitle } = await getProfile();
  // Browsers use the title as the default file name when saving as PDF.
  return { title: cvFileName(fullName, cvTitle), robots: { index: false, follow: false } };
}

export default async function CvPrintPage() {
  const [profile, experiences, projects] = await Promise.all([getProfile(), getCvExperiences(), getCvProjects()]);
  return <CvDocument profile={profile} experiences={experiences} projects={projects} showPhone />;
}
