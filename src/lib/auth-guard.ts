import 'server-only';
import { redirect } from 'next/navigation';
import type { Session } from 'next-auth';
import { auth, isAdminGithubId } from '@/auth';

/**
 * Call at the top of every admin page AND every admin server action.
 * (Layouts aren't re-run on client navigation, and server actions are
 * public endpoints, so a check in the layout alone is not enough.)
 */
export async function requireAdmin(): Promise<Session> {
  const session = await auth();
  // Re-checked on every request, so changing ADMIN_GITHUB_ID revokes old sessions.
  if (!session?.user || !isAdminGithubId(session.user.githubId)) {
    redirect('/admin/login');
  }
  return session;
}

export async function isSignedInAdmin(): Promise<boolean> {
  const session = await auth();
  return Boolean(session?.user && isAdminGithubId(session.user.githubId));
}
