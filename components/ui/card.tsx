import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Card (Notion/GitBook style)
 * - Menos bordas e menos sombra
 * - Mais “respiro” e leitura contínua
 */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        // leve, sem “caixa pesada”
        'rounded-xl bg-card/35',
        'border border-line/40',
        'transition',
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-4 pb-2', className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-4 pt-0', className)} {...props} />;
}
