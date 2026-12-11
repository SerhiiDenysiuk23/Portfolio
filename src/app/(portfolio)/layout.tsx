import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { getProfile } from '@/lib/data';
import '@/styles/portfolio/index.scss';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-sans' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], display: 'swap', variable: '--font-display' });

// Absolute URLs for Open Graph images: Netlify sets URL to the site's address.
const siteUrl = process.env.URL ?? 'http://localhost:3000';

export async function generateMetadata(): Promise<Metadata> {
  const { fullName, cvTitle, about } = await getProfile();
  const title = `${fullName} | ${cvTitle}`;
  return {
    metadataBase: new URL(siteUrl),
    title,
    description: about,
    openGraph: { type: 'website', title, description: about, siteName: fullName },
    twitter: { card: 'summary_large_image', title, description: about },
    manifest: '/manifest.json',
    icons: { icon: '/favicon.ico', apple: '/logo192.png' },
    other: { freelancehunt: '9c99a6b0fd04bc9' }, // site-ownership check for the Freelancehunt profile
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0e1014' },
    { media: '(prefers-color-scheme: light)', color: '#f7f7f9' },
  ],
};

// The portfolio and the CV are separate root layouts on purpose: their global
// styles conflict, and separate root layouts guarantee each page only loads
// its own stylesheet.
export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body>{children}</body>
    </html>
  );
}
