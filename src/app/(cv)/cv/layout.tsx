import type { Metadata } from 'next';
import '@/styles/cv.scss';

export const metadata: Metadata = {
  icons: { icon: '/favicon.ico' },
};

export default function CvLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
