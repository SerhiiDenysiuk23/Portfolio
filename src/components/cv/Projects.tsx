import type { ProjectType } from '@/types/content';
import { displayUrl } from '@/lib/format';
import ProjectItem from './ProjectItem';

const Projects = ({ projects, portfolioUrl }: { projects: ProjectType[]; portfolioUrl: string }) => {
  return (
    <div className="info-block" id="projects">
      <h3>Projects</h3>
      {projects.map((project) => (
        <ProjectItem key={project.id} project={project} />
      ))}
      More in my portfolio: <a href={portfolioUrl}>https://{displayUrl(portfolioUrl)}</a>
    </div>
  );
};

export default Projects;
