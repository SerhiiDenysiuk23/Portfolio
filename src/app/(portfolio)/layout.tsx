import type { Metadata } from 'next';
import { Krona_One } from 'next/font/google';
import '@/styles/portfolio/index.scss';

const kronaOne = Krona_One({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-krona-one',
});

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'Full-stack developer portfolio of Serhii Denysiuk',
  manifest: '/manifest.json',
  icons: { icon: '/favicon.ico', apple: '/logo192.png' },
  // Site-ownership check for the Freelancehunt profile.
  other: { freelancehunt: '9c99a6b0fd04bc9' },
};

// The portfolio and the CV are separate root layouts on purpose: their global
// styles (body, main, svg, #contacts, .skills-table...) conflict, and separate
// root layouts guarantee each page only loads its own stylesheet.
export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={kronaOne.variable}>
      <body>{children}</body>
    </html>
  );
}
