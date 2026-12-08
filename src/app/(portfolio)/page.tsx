import Header from '@/components/portfolio/Header';
import AboutMe from '@/components/portfolio/AboutMe';
import Skills from '@/components/portfolio/Skills';
import Projects from '@/components/portfolio/Projects';
import Footer from '@/components/portfolio/Footer';
import { getProfile, getProjects } from '@/lib/data';

// Static page, rebuilt from the database at most once an hour.
// The admin panel (stage 4) will also revalidate it immediately on every change.
export const revalidate = 3600;

export default async function HomePage() {
  const [profile, projects] = await Promise.all([getProfile(), getProjects()]);

  return (
    <>
      <Header />
      <main className="container">
        <AboutMe text={profile.about} />
        <Skills frontend={profile.skills.frontend} backend={profile.skills.backend} />
        <Projects projects={projects} />
      </main>
      <Footer contacts={profile.contacts} />
    </>
  );
}
