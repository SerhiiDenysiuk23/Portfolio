import type { ExperienceType, Profile, ProjectType } from '@/types/content';
import Summary from './Summary';
import Contacts from './Contacts';
import Skills from './Skills';
import Experience from './Experience';
import Projects from './Projects';
import Education from './Education';
import Languages from './Languages';

interface CvDocumentProps {
  profile: Profile;
  experiences: ExperienceType[];
  projects: ProjectType[];
  /** Only for the admin print page (PDF); the public page never includes the phone. */
  showPhone: boolean;
}

export default function CvDocument({ profile, experiences, projects, showPhone }: CvDocumentProps) {
  return (
    <main>
      <Summary
        fullName={profile.fullName}
        title={profile.cvTitle}
        location={profile.location}
        availability={profile.cvAvailability}
        summary={profile.cvSummary}
      />
      <Contacts contacts={profile.contacts} showPhone={showPhone} />
      <Skills groups={profile.cvSkills} />
      <Experience items={experiences} />
      <Projects projects={projects} portfolioUrl={profile.contacts.website} />
      <Education items={profile.education} />
      <Languages items={profile.languages} />
    </main>
  );
}
