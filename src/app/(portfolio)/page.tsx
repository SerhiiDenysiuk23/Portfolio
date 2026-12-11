import SiteHeader from '@/components/portfolio/SiteHeader';
import Hero from '@/components/portfolio/Hero';
import Section from '@/components/portfolio/Section';
import ExperienceList from '@/components/portfolio/ExperienceList';
import ProjectGrid from '@/components/portfolio/ProjectGrid';
import SkillGroups from '@/components/portfolio/SkillGroups';
import Contact from '@/components/portfolio/Contact';
import StatsTracker from '@/components/StatsTracker';
import { getCvExperiences, getProfile, getProjects } from '@/lib/data';

// Static page, rebuilt from the database at most once an hour; saving in the
// admin panel revalidates it immediately.
export const revalidate = 3600;

export default async function HomePage() {
  const [profile, experiences, projects] = await Promise.all([getProfile(), getCvExperiences(), getProjects()]);

  return (
    <>
      <StatsTracker />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader name={profile.fullName} />
      <main id="main">
        <span id="top" />
        <Hero profile={profile} />

        {experiences.length > 0 && (
          <Section id="experience" title="Experience">
            <ExperienceList items={experiences} />
          </Section>
        )}

        <Section id="projects" title="Projects" intro="Selected work first, then smaller projects grouped by type.">
          <ProjectGrid projects={projects} />
        </Section>

        <Section id="skills" title="Skills">
          <SkillGroups groups={profile.cvSkills} />
        </Section>

        <Section id="contact" title="Get in touch">
          <Contact contacts={profile.contacts} />
        </Section>
      </main>
      <footer className="site-footer">
        <div className="container">
          <p>
            © {new Date().getFullYear()} {profile.fullName}
          </p>
        </div>
      </footer>
    </>
  );
}
