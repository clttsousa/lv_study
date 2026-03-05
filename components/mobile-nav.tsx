'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const items = [
  { href: '/study', label: 'Conteúdo' },
  { href: '/quiz', label: 'Quiz' },
  { href: '/attempts', label: 'Resultados' },
  { href: '/dashboard', label: 'Dashboard' }
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="relative sm:hidden">
      <Button variant="ghost" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav">
        ☰
        <span className="sr-only">Menu</span>
      </Button>

      {open ? (
        <div
          id="mobile-nav"
          ref={panelRef}
          className="absolute right-0 mt-2 w-48 overflow-hidden rounded-2xl border border-line/70 bg-bg shadow-card"
          role="menu"
        >
          <div className="grid">
            {items.map((it) => (
              <Link
                key={it.href}
                href={it.href}
                className={
                  'px-4 py-3 text-sm font-semibold transition hover:bg-card/60 ' +
                  (pathname === it.href || pathname.startsWith(it.href + '/') ? 'bg-card/60' : '')
                }
                role="menuitem"
              >
                {it.label}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
