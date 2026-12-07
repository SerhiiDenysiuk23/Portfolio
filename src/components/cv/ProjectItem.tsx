import type { ProjectType } from '@/types/project';

const ProjectItem = ({ project }: { project: ProjectType }) => {
  return (
    <div className="project">
      <div className="project-title">{project.name}</div>
      {project.duration && (
        <div>
          <b>Duration:</b> {project.duration}
        </div>
      )}
      {project.githubLink && (
        <div className="project-github-link">
          <b>GitHub Link:</b> <a href={project.githubLink}>{project.githubLink}</a>
        </div>
      )}
      {project.deployLink && (
        <div className="project-github-link">
          <b>Deploy Link:</b> <a href={project.deployLink}>{project.deployLink}</a>
        </div>
      )}

      <ul className="project-info">
        <li>
          <b>Description:</b> {project.description}
        </li>
        <li>
          <b>Stack:</b> {project.stack.join(', ')}
        </li>
      </ul>
    </div>
  );
};

export default ProjectItem;
