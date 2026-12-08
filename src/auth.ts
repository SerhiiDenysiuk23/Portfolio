import NextAuth, { type DefaultSession } from 'next-auth';
import GitHub from 'next-auth/providers/github';

// Single-admin setup: only the GitHub account whose numeric id equals
// ADMIN_GITHUB_ID can sign in. Sessions are stateless JWT cookies (no DB).
// GitHub credentials come from AUTH_GITHUB_ID / AUTH_GITHUB_SECRET, the
// cookie is encrypted with AUTH_SECRET.

declare module 'next-auth' {
  interface Session {
    user: { githubId?: string; login?: string } & DefaultSession['user'];
  }
}

// JWT is declared in @auth/core; next-auth/jwt only re-exports it.
declare module '@auth/core/jwt' {
  interface JWT {
    githubId?: string;
    login?: string;
  }
}

/** Fails closed: if ADMIN_GITHUB_ID is not configured, nobody is an admin. */
export function isAdminGithubId(githubId: unknown): boolean {
  const adminId = process.env.ADMIN_GITHUB_ID?.trim();
  return Boolean(adminId) && githubId != null && String(githubId) === adminId;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  // Use the request's Host header for callback URLs. Needed for `next start`
  // and Netlify (Auth.js only auto-trusts dev mode and Vercel). Safe here:
  // GitHub only redirects to the URIs registered in the OAuth App.
  trustHost: true,
  session: { strategy: 'jwt', maxAge: 7 * 24 * 60 * 60 },
  pages: { signIn: '/admin/login', error: '/admin/login' },
  callbacks: {
    signIn({ account, profile }) {
      if (account?.provider === 'github' && isAdminGithubId(profile?.id)) {
        return true;
      }
      // Logged on the server only; helps find your id when setting up ADMIN_GITHUB_ID.
      console.warn(
        `[auth] Sign-in denied for GitHub user "${profile?.login}" (id ${profile?.id}). ` +
          'Only the account with id = ADMIN_GITHUB_ID is allowed.',
      );
      return false;
    },
    jwt({ token, profile }) {
      // `profile` is only present right after sign-in.
      if (profile) {
        token.githubId = String(profile.id);
        token.login = typeof profile.login === 'string' ? profile.login : undefined;
      }
      return token;
    },
    session({ session, token }) {
      session.user.githubId = token.githubId;
      session.user.login = token.login;
      return session;
    },
  },
});
