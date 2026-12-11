import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { signIn } from '@/auth';
import { isSignedInAdmin } from '@/lib/auth-guard';

export const metadata: Metadata = { title: 'Sign in' };

const ERROR_MESSAGES: Record<string, string> = {
  AccessDenied: 'This GitHub account is not allowed to manage the site.',
  Configuration: 'Sign-in is misconfigured on the server. Check the AUTH_* environment variables.',
};

/** Only allow redirects back into the admin area (no open redirects). */
function safeRedirectTarget(callbackUrl: string | undefined): string {
  return callbackUrl?.startsWith('/admin') && !callbackUrl.startsWith('/admin/login') ? callbackUrl : '/admin';
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const { error, callbackUrl } = await searchParams;
  const redirectTo = safeRedirectTarget(callbackUrl);

  if (await isSignedInAdmin()) {
    redirect(redirectTo);
  }

  async function signInWithGitHub() {
    'use server';
    await signIn('github', { redirectTo });
  }

  return (
    <main className="login">
      <form className="login__card" action={signInWithGitHub}>
        <h1>Admin</h1>
        <p className="muted">Sign in to manage portfolio content.</p>
        {error && <p className="login__error">{ERROR_MESSAGES[error] ?? 'Sign-in failed. Please try again.'}</p>}
        <button type="submit" className="button button--primary">
          Sign in with GitHub
        </button>
      </form>
    </main>
  );
}
