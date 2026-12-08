import type { Metadata } from 'next';
import Summary from '@/components/cv/Summary';
import Contacts from '@/components/cv/Contacts';
import Skills from '@/components/cv/Skills';
import Projects from '@/components/cv/Projects';
import Education from '@/components/cv/Education';
import Languages from '@/components/cv/Languages';
import { getCvProjects, getProfile } from '@/lib/data';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { fullName } = await getProfile();
  // Also used by the browser as the default file name when saving the CV as PDF.
  return { title: `${fullName} - CV` };
}

export default async function CvPage() {
  const [profile, projects] = await Promise.all([getProfile(), getCvProjects()]);

  return (
    <main>
      <Summary
        fullName={profile.fullName}
        title={profile.cvTitle}
        location={profile.location}
        summary={profile.cvSummary}
      />
      <Contacts contacts={profile.contacts} />
      <Skills skills={profile.skills.cv} />
      <Projects projects={projects} portfolioUrl={profile.contacts.website} />
      <Education items={profile.education} />
      <Languages items={profile.languages} />
    </main>
  );
}
