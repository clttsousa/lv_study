'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function NavLink({
  href,
  children,
  className = '',
  exact = false
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  exact?: boolean;
}) {
  const pathname = usePathname();
  const isActive = exact ? pathname === href : pathname === href || pathname.startsWith(href + '/');

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={
        'rounded-2xl px-3 py-2 text-sm font-semibold transition focus-visible:outline-offset-4 ' +
        (isActive
          ? 'bg-card/70 text-text shadow-sm ring-1 ring-line/70'
          : 'text-text/90 hover:bg-card/50') +
        ' ' +
        className
      }
    >
      {children}
    </Link>
  );
}
