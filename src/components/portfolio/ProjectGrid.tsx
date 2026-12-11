import type { ProjectType } from '@/types/content';
import { PROJECT_KIND_LABELS, type ProjectKind } from '@/lib/project-kinds';
import ProjectLinks from './ProjectLinks';
import Tags from './Tags';

/** Large cards with a screenshot (or a typographic cover) for featured projects. */
const FeaturedCard = ({ project }: { project: ProjectType }) => (
  <article className="project-card">
    <div className="project-card__media">
      {project.screenshotUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- local and uploaded screenshots; the frame fixes the aspect ratio
        <img src={project.screenshotUrl} alt={`Screenshot of ${project.name}`} loading="lazy" decoding="async" />
      ) : (
        <div className="project-card__cover" aria-hidden="true">
          <span>{project.name}</span>
        </div>
      )}
    </div>
    <div className="project-card__body">
      <div className="project-card__heading">
        <h3>{project.name}</h3>
        {project.duration && <p className="project-card__dates">{project.duration}</p>}
      </div>
      {project.kind && <p className="kind-label">{PROJECT_KIND_LABELS[project.kind]}</p>}
      {/* The CV text is the concise version; small cards show the full description. */}
      <p className="project-card__description">{project.cvDescription}</p>
      <Tags items={project.stack} label={`${project.name} stack`} />
      <ProjectLinks project={project} />
    </div>
  </article>
);

/** Compact text cards for everything else. */
const SmallCard = ({ project }: { project: ProjectType }) => (
  <article className="mini-card">
    <div className="mini-card__heading">
      <h4>{project.name}</h4>
      {project.year && <p className="mini-card__year">{project.year}</p>}
    </div>
    <p className="mini-card__description">{project.description}</p>
    {project.stack.length > 0 && <p className="mini-card__stack">{project.stack.join(' · ')}</p>}
    <ProjectLinks project={project} />
  </article>
);

/** Groups for the smaller cards, in display order; projects without a type go last. */
const GROUPS: { kind: ProjectKind | undefined; title: string }[] = [
  { kind: 'client', title: 'Client work' },
  { kind: 'study', title: 'Study projects' },
  { kind: 'volunteer', title: 'Volunteer' },
  { kind: 'test', title: 'Test tasks' },
  { kind: undefined, title: 'Other projects' },
];

const ProjectGrid = ({ projects }: { projects: ProjectType[] }) => {
  const featured = projects.filter((project) => project.featured);
  const others = projects.filter((project) => !project.featured);
  const groups = GROUPS.map((group) => ({ ...group, items: others.filter((project) => project.kind === group.kind) })).filter(
    (group) => group.items.length > 0,
  );
  return (
    <>
      {featured.length > 0 && (
        <div className="project-grid">
          {featured.map((project) => (
            <FeaturedCard key={project.id} project={project} />
          ))}
        </div>
      )}
      {groups.map((group) => (
        <div key={group.title} className="more-projects">
          <h3 className="more-projects__title">{group.title}</h3>
          <div className="mini-grid">
            {group.items.map((project) => (
              <SmallCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
};

export default ProjectGrid;
