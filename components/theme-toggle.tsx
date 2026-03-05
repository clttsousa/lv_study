'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  const saved = window.localStorage.getItem('telecom-theme');
  if (saved === 'light' || saved === 'dark') return saved;
  // Preferência do sistema
  const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)')?.matches;
  return prefersLight ? 'light' : 'dark';
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getInitialTheme() as any);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'light') html.dataset.theme = 'light';
    else delete (html as any).dataset.theme;
    window.localStorage.setItem('telecom-theme', theme);
  }, [theme]);

  return (
    <Button
      variant="ghost"
      onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
      title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
      className="px-3"
    >
      <span aria-hidden>{theme === 'dark' ? '🌙' : '☀️'}</span>
      <span className="hidden sm:inline">{theme === 'dark' ? 'Escuro' : 'Claro'}</span>
    </Button>
  );
}
