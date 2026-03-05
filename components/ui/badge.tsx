import * as React from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'outline';

export function Badge({
  className,
  variant = 'default',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold',
        variant === 'default' && 'border-line/70 bg-card/40 text-muted',
        variant === 'outline' && 'border-line/70 bg-transparent text-text hover:bg-card/40 transition',
        className
      )}
      {...props}
    />
  );
}
