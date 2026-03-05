'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

type Props = {
  value: number; // 0–100
  className?: string;
  showLabel?: boolean;
};

export function ScoreBar({ value, className, showLabel = false }: Props) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setWidth(value), 80);
    return () => clearTimeout(t);
  }, [value]);

  const color =
    value >= 70
      ? 'from-good to-good/80'
      : value >= 50
      ? 'from-warn to-warn/80'
      : 'from-bad to-bad/80';

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-bg/60">
        <div
          className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-700', color)}
          style={{ width: `${width}%` }}
        />
      </div>
      {showLabel && <span className="w-10 text-right text-xs font-bold text-text">{value}%</span>}
    </div>
  );
}
