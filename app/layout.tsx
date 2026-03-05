import './globals.css';
import type { Metadata } from 'next';
import { Inter_Tight, JetBrains_Mono } from 'next/font/google';
import { AppShell } from '@/components/app-shell';

const interTight = Inter_Tight({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap'
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'Telecom Study — Curso Interno (NOC)',
  description: 'Curso interno didático + quiz interativo para estudar operação de rede telecom/ISP.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`telecom-bg ${interTight.variable} ${jetbrains.variable}`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-2xl focus:bg-bg focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-text focus:shadow-card"
        >
          Pular para o conteúdo
        </a>

        <AppShell>
          {children}
          <div className="mt-10 border-t border-line/40 pt-6 text-xs text-muted">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>Telecom Study • Curso interno</span>
              <span>SQLite • Next.js • Tailwind</span>
            </div>
          </div>
        </AppShell>
      </body>
    </html>
  );
}
