import { cn } from '@/lib/utils';

type Props = { difficulty: string; className?: string };

const MAP: Record<string, { label: string; cls: string }> = {
  easy: { label: 'Fácil', cls: 'bg-good/15 text-good border-good/30' },
  medium: { label: 'Médio', cls: 'bg-warn/15 text-warn border-warn/30' },
  hard: { label: 'Difícil', cls: 'bg-bad/15 text-bad border-bad/30' },
  expert: { label: 'Expert', cls: 'bg-accent/15 text-accent border-accent/30' }
};

export function DifficultyBadge({ difficulty, className }: Props) {
  const d = MAP[difficulty] ?? { label: difficulty, cls: 'bg-card/40 text-muted border-line/50' };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-bold',
        d.cls,
        className
      )}
    >
      {d.label}
    </span>
  );
}
