import Link from 'next/link';
import { requireAdmin } from '@/lib/auth-guard';
import AdminNav from '@/components/admin/AdminNav';
import { signOutAction } from '../actions';

// Shell for every signed-in admin page. Each page still calls requireAdmin()
// itself: layouts are not re-run on client-side navigation.
export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="admin">
      <header className="admin__header">
        <AdminNav />
        <div className="admin__user">
          <Link href="/" className="muted">
            View site
          </Link>
          {session.user.image && (
            // eslint-disable-next-line @next/next/no-img-element -- small external avatar
            <img src={session.user.image} alt="" />
          )}
          <span>{session.user.login ?? session.user.name}</span>
          <form action={signOutAction}>
            <button type="submit" className="button button--small">
              Sign out
            </button>
          </form>
        </div>
      </header>
      {children}
    </div>
  );
}
