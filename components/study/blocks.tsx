'use client';

import { clsx } from 'clsx';

export function Callout({
  tone = 'info',
  title,
  children
}: {
  tone?: 'info' | 'warn' | 'danger' | 'success';
  title: string;
  children: React.ReactNode;
}) {
  const toneClasses = {
    info: 'border-line/70 bg-card/35',
    warn: 'border-warn/40 bg-warn/10',
    danger: 'border-bad/40 bg-bad/10',
    success: 'border-good/40 bg-good/10'
  }[tone];

  const dot = {
    info: 'bg-accent',
    warn: 'bg-warn',
    danger: 'bg-bad',
    success: 'bg-good'
  }[tone];

  return (
    <div className={clsx('not-prose rounded-2xl border p-4', toneClasses)}>
      <div className="flex items-center gap-2">
        <span className={clsx('h-2 w-2 rounded-full', dot)} aria-hidden />
        <div className="text-sm font-extrabold text-text">{title}</div>
      </div>
      <div className="mt-2 text-sm text-muted">{children}</div>
    </div>
  );
}

export function TerminalBlock({
  title,
  children,
  lines
}: {
  title?: string;
  children?: React.ReactNode;
  /** Convenience: pass an array of lines instead of children */
  lines?: string[];
}) {
  const content = typeof lines !== 'undefined' ? lines.join('\n') : children;
  return (
    <div className="not-prose overflow-hidden rounded-2xl border border-line/70 bg-bg/40">
      <div className="flex items-center justify-between border-b border-line/70 px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-bad/70" />
          <span className="h-2 w-2 rounded-full bg-warn/70" />
          <span className="h-2 w-2 rounded-full bg-good/70" />
        </div>
        {title ? <div className="text-xs font-semibold text-muted">{title}</div> : null}
      </div>
      <pre className="m-0 overflow-auto p-4 text-[12px] leading-5 text-text">
        <code className="font-mono">{content}</code>
      </pre>
    </div>
  );
}

export function KpiRow({
  items
}: {
  items: Array<{ label: string; value: string; hint?: string }>;
}) {
  return (
    <div className="not-prose grid gap-3 md:grid-cols-3">
      {items.map((it) => (
        <div key={it.label} className="rounded-2xl border border-line/70 bg-card/30 p-4">
          <div className="text-xs font-semibold text-muted">{it.label}</div>
          <div className="mt-1 text-lg font-extrabold text-text">{it.value}</div>
          {it.hint ? <div className="mt-1 text-xs text-muted">{it.hint}</div> : null}
        </div>
      ))}
    </div>
  );
}
