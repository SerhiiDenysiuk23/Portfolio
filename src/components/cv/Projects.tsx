import type { ProjectType } from '@/types/content';
import { displayUrl } from '@/lib/format';
import ProjectItem from './ProjectItem';

const Projects = ({ projects, portfolioUrl }: { projects: ProjectType[]; portfolioUrl: string }) => {
  const fullEntries = projects.filter((project) => !project.cvCompact);
  // Smaller / older projects share one line: "Re-Tech (freelance redesign, 2024) · ..."
  const compactEntries = projects.filter((project) => project.cvCompact);

  return (
    <div className="info-block" id="projects">
      <h3>Projects</h3>
      {fullEntries.map((project) => (
        <ProjectItem key={project.id} project={project} />
      ))}
      {compactEntries.length > 0 && (
        <div className="projects-earlier">
          <b>Earlier:</b>{' '}
          {compactEntries
            .map((project) => {
              const details = [project.cvDescription, project.year].filter(Boolean).join(', ');
              return details ? `${project.name} (${details})` : project.name;
            })
            .join(' · ')}
        </div>
      )}
      <div className="projects-more">
        More in my portfolio: <a href={portfolioUrl}>{displayUrl(portfolioUrl)}</a>
      </div>
    </div>
  );
};

export default Projects;
