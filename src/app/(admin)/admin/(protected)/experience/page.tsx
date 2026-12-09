import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth-guard';
import { listExperiencesForAdmin } from '@/lib/admin/queries';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { deleteExperience, setExperienceInCv } from './actions';

export const metadata: Metadata = { title: 'Experience' };

export default async function AdminExperiencePage() {
  await requireAdmin();
  const items = await listExperiencesForAdmin();

  return (
    <>
      <div className="page-heading">
        <h1>Experience</h1>
        <Link href="/admin/experience/new" className="button button--primary">
          + Add experience
        </Link>
      </div>
      <p className="muted">Jobs and contracts for the CV, newest first.</p>

      <table className="table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Role</th>
            <th>Period</th>
            <th>In CV</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className={item.showInCv ? undefined : 'table__row--muted'}>
              <td>
                <Link href={`/admin/experience/${item.id}`}>{item.company}</Link>
              </td>
              <td>{item.role}</td>
              <td className="muted">{item.duration ?? '-'}</td>
              <td>
                <form action={setExperienceInCv.bind(null, item.id, !item.showInCv)}>
                  <button type="submit" className={`toggle${item.showInCv ? ' toggle--on' : ''}`}>
                    {item.showInCv ? 'In CV' : 'Hidden'}
                  </button>
                </form>
              </td>
              <td className="table__actions">
                <Link href={`/admin/experience/${item.id}`} className="button button--small">
                  Edit
                </Link>
                <form action={deleteExperience.bind(null, item.id)}>
                  <ConfirmButton
                    message={`Delete “${item.company}”? This cannot be undone.`}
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
