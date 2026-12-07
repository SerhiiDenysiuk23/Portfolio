import type { ProjectType } from '@/types/project';
import ProjectItem from './ProjectItem';

const PORTFOLIO_URL = 'https://serhiidenysiukportfolio.netlify.app/';

const Projects = ({ projects }: { projects: ProjectType[] }) => {
  return (
    <div className="info-block" id="projects">
      <h3>Projects</h3>
      {projects.map((project) => (
        <ProjectItem key={project.name} project={project} />
      ))}
      More in my portfolio: <a href={PORTFOLIO_URL}>https://serhiidenysiukportfolio.netlify.app</a>
    </div>
  );
};

export default Projects;
