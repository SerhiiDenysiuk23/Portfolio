import type { Metadata } from 'next';
import Link from 'next/link';
import { signOut } from '@/auth';
import { requireAdmin } from '@/lib/auth-guard';
import { getContentStats } from '@/lib/data';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function AdminDashboardPage() {
  const session = await requireAdmin();
  const stats = await getContentStats();

  async function signOutAction() {
    'use server';
    await signOut({ redirectTo: '/admin/login' });
  }

  return (
    <div className="admin">
      <header className="admin__header">
        <h1>Dashboard</h1>
        <div className="admin__user">
          {session.user.image && (
            // eslint-disable-next-line @next/next/no-img-element -- small external avatar
            <img src={session.user.image} alt="" />
          )}
          <span>{session.user.login ?? session.user.name}</span>
          <form action={signOutAction}>
            <button type="submit" className="button">
              Sign out
            </button>
          </form>
        </div>
      </header>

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

      <p className="muted">
        <Link href="/">Open site</Link> · <Link href="/cv">Open CV</Link>
      </p>
    </div>
  );
}
