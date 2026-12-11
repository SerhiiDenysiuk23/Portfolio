import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth-guard';
import { listProjectsForAdmin } from '@/lib/admin/queries';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { deleteProject, setProjectFlag } from './actions';

export const metadata: Metadata = { title: 'Projects' };

export default async function AdminProjectsPage() {
  await requireAdmin();
  const projects = await listProjectsForAdmin();

  return (
    <>
      <div className="page-heading">
        <h1>Projects</h1>
        <Link href="/admin/projects/new" className="button button--primary">
          + Add project
        </Link>
      </div>
      <p className="muted">Sorted like on the site: newest start date first, undated projects last.</p>

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Period</th>
            <th>On site</th>
            <th>In CV</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => (
            <tr key={project.id} className={project.published ? undefined : 'table__row--muted'}>
              <td>
                <Link href={`/admin/projects/${project.id}`}>{project.name}</Link>
              </td>
              <td className="muted">{project.duration ?? '-'}</td>
              <td>
                <form action={setProjectFlag.bind(null, project.id, 'published', !project.published)}>
                  <button type="submit" className={`toggle${project.published ? ' toggle--on' : ''}`}>
                    {project.published ? 'Published' : 'Hidden'}
                  </button>
                </form>
              </td>
              <td>
                <form action={setProjectFlag.bind(null, project.id, 'showInCv', !project.showInCv)}>
                  <button type="submit" className={`toggle${project.showInCv ? ' toggle--on' : ''}`}>
                    {project.showInCv ? 'In CV' : 'Not in CV'}
                  </button>
                </form>
              </td>
              <td className="table__actions">
                <Link href={`/admin/projects/${project.id}`} className="button button--small">
                  Edit
                </Link>
                <form action={deleteProject.bind(null, project.id)}>
                  <ConfirmButton
                    message={`Delete “${project.name}”? This cannot be undone.`}
                    className="button button--small button--danger"
                  >
                    Delete
                  </ConfirmButton>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
