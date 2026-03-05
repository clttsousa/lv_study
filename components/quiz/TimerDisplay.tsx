'use client';

import { useEffect, useState } from 'react';

type Props = {
  startedAt: number | null;
  stopped?: boolean;
};

export function TimerDisplay({ startedAt, stopped }: Props) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!startedAt || stopped) return;
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [startedAt, stopped]);

  useEffect(() => {
    if (stopped && startedAt) {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }
  }, [stopped, startedAt]);

  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <span className="rounded-lg border border-line/60 bg-card/30 px-2 py-1 font-mono text-xs text-muted" title="Tempo decorrido">
      ⏱ {formatted}
    </span>
  );
}
