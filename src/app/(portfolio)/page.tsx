import Header from '@/components/portfolio/Header';
import AboutMe from '@/components/portfolio/AboutMe';
import Skills from '@/components/portfolio/Skills';
import Projects from '@/components/portfolio/Projects';
import Footer from '@/components/portfolio/Footer';
import { getProjects, getSkills } from '@/lib/data';

export default async function HomePage() {
  const [projects, skills] = await Promise.all([getProjects(), getSkills()]);

  return (
    <>
      <Header />
      <main className="container">
        <AboutMe />
        <Skills frontend={skills.frontend} backend={skills.backend} />
        <Projects projects={projects} />
      </main>
      <Footer />
    </>
  );
}
