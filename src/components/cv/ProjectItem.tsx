import type { ProjectType } from '@/types/content';
import { displayUrl } from '@/lib/format';

const ProjectItem = ({ project }: { project: ProjectType }) => {
  const links = [project.deployLink, project.githubLink].filter((link): link is string => Boolean(link));

  return (
    <div className="project">
      <div className="project-title">
        {project.name}
        {project.duration && <span className="item-meta"> · {project.duration}</span>}
      </div>
      <div className="project-description">{project.cvDescription}</div>
      <div className="project-details">
        <b>Stack:</b> {project.stack.join(', ')}
        {links.map((link) => (
          <span key={link}>
            {' · '}
            <a href={link}>{displayUrl(link)}</a>
          </span>
        ))}
      </div>
    </div>
  );
};

export default ProjectItem;
