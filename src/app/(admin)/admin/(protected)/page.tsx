import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth-guard';
import { getContentStats } from '@/lib/data';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function AdminDashboardPage() {
  await requireAdmin();
  const stats = await getContentStats();

  return (
    <>
      <h1>Dashboard</h1>

      <section className="stats">
        <div className="stats__item">
          <div className="stats__value">{stats.projects}</div>
          <div className="stats__label">projects total</div>
        </div>
        <div className="stats__item">
          <div className="stats__value">{stats.published}</div>
          <div className="stats__label">published on the site</div>
        </div>
        <div className="stats__item">
          <div className="stats__value">{stats.inCv}</div>
          <div className="stats__label">shown in the CV</div>
        </div>
      </section>

      <div className="form__actions">
        <Link href="/admin/projects/new" className="button button--primary">
          + Add project
        </Link>
        <Link href="/admin/profile" className="button">
          Edit profile
        </Link>
        <Link href="/cv" className="button">
          Open CV
        </Link>
      </div>
    </>
  );
}
