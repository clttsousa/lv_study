'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';
import { MobileNav } from '@/components/mobile-nav';

const nav = [
  { href: '/study', label: 'Conteúdo' },
  { href: '/quiz', label: 'Quiz' },
  { href: '/attempts', label: 'Resultados' },
  { href: '/dashboard', label: 'Dashboard' }
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + '/');
}

/**
 * Shell (Notion/GitBook style)
 * - Sidebar mais fina e “quiet”
 * - Menos caixas e bordas
 * - Conteúdo central com foco em leitura
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen w-full">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[260px_1fr]">
        {/* Sidebar (desktop) */}
        <aside className="hidden border-r border-line/40 bg-bg/65 backdrop-blur lg:block">
          <div className="sticky top-0 flex h-screen flex-col gap-5 px-4 py-5">
            <Link href="/" className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-card/25">
              <div className="grid h-10 w-10 place-items-center rounded-xl border border-line/40 bg-card/30 text-sm font-extrabold text-text">
                TS
              </div>
              <div className="leading-tight">
                <div className="text-sm font-extrabold tracking-tight text-text">Telecom Study</div>
                <div className="text-[11px] text-muted">Curso interno • NOC</div>
              </div>
            </Link>

            <nav className="grid gap-1" aria-label="Navegação lateral">
              {nav.map((it) => {
                const active = isActive(pathname, it.href);
                return (
                  <Link
                    key={it.href}
                    href={it.href}
                    className={[
                      'flex items-center justify-between rounded-xl px-3 py-2 text-sm transition',
                      active ? 'bg-card/30 text-text' : 'text-muted hover:bg-card/20 hover:text-text'
                    ].join(' ')}
                  >
                    <span className="font-semibold">{it.label}</span>
                    <span className={['h-1.5 w-1.5 rounded-full', active ? 'bg-accent' : 'bg-transparent'].join(' ')} />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto flex items-center justify-between rounded-xl border border-line/40 bg-card/20 px-3 py-2">
              <div className="text-xs text-muted">Tema</div>
              <ThemeToggle />
            </div>
          </div>
        </aside>

        {/* Main column */}
        <div className="min-w-0">
          {/* Top bar (mobile + contextual) */}
          <header className="sticky top-0 z-50 border-b border-line/40 bg-bg/70 backdrop-blur">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 lg:px-6">
              <div className="flex items-center gap-3">
                <MobileNav />
                <Link href="/" className="flex items-center gap-2 lg:hidden">
                  <div className="grid h-9 w-9 place-items-center rounded-xl border border-line/40 bg-card/25 text-sm font-extrabold text-text">
                    TS
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-extrabold tracking-tight text-text">Telecom Study</div>
                    <div className="text-[11px] text-muted">Curso interno</div>
                  </div>
                </Link>
              </div>

              <div className="hidden lg:flex items-center gap-2 text-[11px] text-muted">
                <span className="rounded-lg border border-line/40 bg-card/15 px-2 py-1">Estudos</span>
                <span className="rounded-lg border border-line/40 bg-card/15 px-2 py-1">Quiz</span>
              </div>

              <div className="flex items-center gap-2 lg:hidden">
                <ThemeToggle />
              </div>
            </div>
          </header>

          <main id="main" className="px-4 py-6 lg:px-6 lg:py-8">
            {/* Páginas escolhem seu max-width; default: leitura */}
            <div className="mx-auto w-full max-w-5xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
