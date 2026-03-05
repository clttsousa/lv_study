import * as React from 'react';
import { cn } from '@/lib/utils';

type Variant = 'default' | 'primary' | 'ghost' | 'danger';

export function Button({
  className,
  variant = 'default',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold transition',
        'border border-line/70 bg-card/40 hover:bg-card/60 shadow-sm',
        'disabled:opacity-50 disabled:pointer-events-none',
        variant === 'primary' &&
          'border-transparent bg-gradient-to-br from-accent to-accent-2 text-bg shadow-card hover:brightness-105',
        variant === 'ghost' && 'bg-transparent border-transparent hover:bg-card/50',
        variant === 'danger' && 'border-transparent bg-bad text-bg hover:brightness-105',
        className
      )}
      {...props}
    />
  );
}
