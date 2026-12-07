import type { ProjectType } from '@/types/project';
import ProjectCard from './ProjectCard';

const Projects = ({ projects }: { projects: ProjectType[] }) => {
  return (
    <section id="projects">
      <h2>Projects</h2>
      <div className="project-list">
        {projects.map((project) => (
          <ProjectCard key={project.name} project={project} />
        ))}
      </div>
    </section>
  );
};

export default Projects;
