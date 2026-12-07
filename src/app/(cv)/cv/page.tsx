import Summary from '@/components/cv/Summary';
import Contacts from '@/components/cv/Contacts';
import Skills from '@/components/cv/Skills';
import Projects from '@/components/cv/Projects';
import Education from '@/components/cv/Education';
import Languages from '@/components/cv/Languages';
import { getCvProjects, getCvSkills } from '@/lib/data';

export default async function CvPage() {
  const [projects, skills] = await Promise.all([getCvProjects(), getCvSkills()]);

  return (
    <main>
      <Summary />
      <Contacts />
      <Skills skills={skills} />
      <Projects projects={projects} />
      <Education />
      <Languages />
    </main>
  );
}
