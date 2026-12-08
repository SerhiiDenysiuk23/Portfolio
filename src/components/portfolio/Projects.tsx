import type { ProjectType } from '@/types/content';
import ProjectCard from './ProjectCard';

const Projects = ({ projects }: { projects: ProjectType[] }) => {
  return (
    <section id="projects">
      <h2>Projects</h2>
      <div className="project-list">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
};

export default Projects;
