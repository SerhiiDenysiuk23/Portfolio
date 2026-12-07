import type { Metadata } from 'next';
import '@/styles/cv.scss';

export const metadata: Metadata = {
  // Also used by the browser as the default file name when saving the CV as PDF.
  title: 'Serhii Denysiuk - CV',
  icons: { icon: '/favicon.ico' },
};

export default function CvLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
