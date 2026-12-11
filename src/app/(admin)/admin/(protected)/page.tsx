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
          <div className="stats__label">projects in the CV</div>
        </div>
        <div className="stats__item">
          <div className="stats__value">{stats.experiences}</div>
          <div className="stats__label">jobs in the CV</div>
        </div>
      </section>

      <div className="form__actions">
        <Link href="/admin/projects/new" className="button button--primary">
          + Add project
        </Link>
        <Link href="/admin/experience/new" className="button">
          + Add experience
        </Link>
        <Link href="/admin/profile" className="button">
          Edit profile
        </Link>
        <Link href="/cv" className="button">
          Public CV
        </Link>
        {/* Includes the phone number; open it and press Ctrl+P -> Save as PDF. */}
        <Link href="/cv/print" className="button">
          CV for PDF (with phone)
        </Link>
      </div>
    </>
  );
}
