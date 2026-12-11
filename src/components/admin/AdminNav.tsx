'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/projects', label: 'Projects' },
  { href: '/admin/experience', label: 'Experience' },
  { href: '/admin/profile', label: 'Profile' },
  { href: '/admin/stats', label: 'Stats' },
];

export default function AdminNav() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === '/admin' ? pathname === href : pathname.startsWith(href));

  return (
    <nav className="admin-nav">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href} className={isActive(link.href) ? 'active' : undefined}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
