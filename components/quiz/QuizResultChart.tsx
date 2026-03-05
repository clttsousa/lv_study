'use client';

import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

type Props = {
  score: number;
  total: number;
  skipped: number;
};

function hsl(varName: string, alpha = 1) {
  if (typeof window === 'undefined') return '';
  const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  if (!val) return '';
  return `hsla(${val},${alpha})`;
}

export function QuizResultChart({ score, total, skipped }: Props) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const wrong = total - score - skipped;

  useEffect(() => {
    if (!ref.current) return;
    const good = hsl('--good', 0.9);
    const bad = hsl('--bad', 0.8);
    const warn = hsl('--warn', 0.8);
    const lineColor = hsl('--line', 0.5);

    const chart = new Chart(ref.current, {
      type: 'doughnut',
      data: {
        labels: ['Corretas', 'Erradas', 'Puladas'],
        datasets: [
          {
            data: [score, Math.max(0, wrong), Math.max(0, skipped)],
            backgroundColor: [good, bad, warn],
            borderColor: lineColor,
            borderWidth: 2,
            hoverOffset: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: hsl('--muted', 0.9),
              font: { size: 11 },
              boxWidth: 12,
              padding: 12
            }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.parsed} (${Math.round((ctx.parsed / Math.max(1, total)) * 100)}%)`
            }
          }
        }
      }
    });

    return () => chart.destroy();
  }, [score, total, skipped, wrong]);

  const pct = Math.round((score / Math.max(1, total)) * 100);
  const grade = pct >= 80 ? 'Excelente!' : pct >= 60 ? 'Bom!' : pct >= 40 ? 'Razoável' : 'Precisa revisar';
  const gradeColor = pct >= 80 ? 'text-good' : pct >= 60 ? 'text-warn' : 'text-bad';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-48 w-48">
        <canvas ref={ref} />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-text">{pct}%</span>
          <span className={`text-xs font-bold ${gradeColor}`}>{grade}</span>
        </div>
      </div>
    </div>
  );
}
