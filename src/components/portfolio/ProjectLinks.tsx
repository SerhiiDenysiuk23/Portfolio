import type { ProjectType } from '@/types/content';
import { ArrowUpRightIcon, GithubIcon } from './Icons';

const ProjectLinks = ({ project }: { project: ProjectType }) => {
  if (!project.deployLink && !project.githubLink) return null;
  return (
    <div className="project-links">
      {project.deployLink && (
        <a
          href={project.deployLink}
          target="_blank"
          rel="noopener noreferrer"
          data-track-type="project_click"
          data-track-target={`${project.name} · live`}
        >
          Live site <ArrowUpRightIcon />
          <span className="visually-hidden"> of {project.name}</span>
        </a>
      )}
      {project.githubLink && (
        <a
          href={project.githubLink}
          target="_blank"
          rel="noopener noreferrer"
          data-track-type="project_click"
          data-track-target={`${project.name} · code`}
        >
          <GithubIcon /> Code
          <span className="visually-hidden"> of {project.name}</span>
        </a>
      )}
    </div>
  );
};

export default ProjectLinks;
