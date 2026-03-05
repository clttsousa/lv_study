'use client';

import { useEffect, useMemo, useRef } from 'react';
import Chart from 'chart.js/auto';

type AttemptLite = {
  createdAtMs: number;
  topic: string;
  percent: number;
};

function clamp01(n: number) {
  return Math.max(0, Math.min(100, n));
}

function getCSSVar(name: string) {
  if (typeof window === 'undefined') return '';
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function hsl(varName: string, alpha = 1) {
  const val = getCSSVar(varName);
  if (!val) return `hsla(43,74%,52%,${alpha})`;
  return `hsla(${val},${alpha})`;
}

export function AccuracyCharts({ attempts }: { attempts: AttemptLite[] }) {
  const lineRef = useRef<HTMLCanvasElement | null>(null);
  const barRef = useRef<HTMLCanvasElement | null>(null);
  const radarRef = useRef<HTMLCanvasElement | null>(null);

  const { lineLabels, lineData, topicLabels, topicData, avgLine } = useMemo(() => {
    const sorted = [...attempts].sort((a, b) => a.createdAtMs - b.createdAtMs);
    const last = sorted.slice(-30);
    const lineLabels = last.map((a) => {
      const d = new Date(a.createdAtMs);
      return d.toLocaleDateString('pt-BR', { month: 'short', day: '2-digit' });
    });
    const lineData = last.map((a) => clamp01(a.percent));
    const avgLine = lineData.length
      ? Array(lineData.length).fill(Math.round(lineData.reduce((s, v) => s + v, 0) / lineData.length))
      : [];

    const byTopic = new Map<string, { sum: number; n: number }>();
    for (const a of sorted) {
      const cur = byTopic.get(a.topic) ?? { sum: 0, n: 0 };
      cur.sum += a.percent;
      cur.n += 1;
      byTopic.set(a.topic, cur);
    }
    const topic = Array.from(byTopic.entries())
      .map(([t, v]) => ({ t, avg: v.sum / Math.max(1, v.n) }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 8);
    return {
      lineLabels,
      lineData,
      avgLine,
      topicLabels: topic.map((x) => x.t),
      topicData: topic.map((x) => Math.round(clamp01(x.avg)))
    };
  }, [attempts]);

  useEffect(() => {
    if (!lineRef.current || !barRef.current || !radarRef.current) return;

    const accent = hsl('--accent', 1);
    const accentFill = hsl('--accent', 0.15);
    const accent2 = hsl('--accent2', 0.8);
    const mutedColor = hsl('--muted', 0.7);
    const textColor = hsl('--text', 0.85);
    const lineColor = hsl('--line', 0.5);
    const gridColor = lineColor;

    const baseScales = {
      y: {
        min: 0,
        max: 100,
        ticks: { callback: (v: any) => `${v}%`, color: mutedColor, font: { size: 11 } },
        grid: { color: gridColor },
        border: { color: lineColor }
      },
      x: {
        ticks: { maxRotation: 0, autoSkip: true, color: mutedColor, font: { size: 11 } },
        grid: { color: gridColor },
        border: { color: lineColor }
      }
    };

    const line = new Chart(lineRef.current, {
      type: 'line',
      data: {
        labels: lineLabels,
        datasets: [
          {
            label: 'Acurácia (%)',
            data: lineData,
            tension: 0.4,
            pointRadius: 3,
            pointHoverRadius: 6,
            borderWidth: 2.5,
            borderColor: accent,
            pointBackgroundColor: accent,
            fill: true,
            backgroundColor: accentFill
          },
          {
            label: 'Média',
            data: avgLine,
            tension: 0,
            pointRadius: 0,
            borderWidth: 1.5,
            borderDash: [6, 4],
            borderColor: accent2,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: true, labels: { color: mutedColor, font: { size: 11 }, boxWidth: 14 } },
          tooltip: { enabled: true, callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}%` } }
        },
        scales: baseScales
      }
    });

    const barColors = topicData.map((v) =>
      v >= 70 ? hsl('--good', 0.85) : v >= 50 ? hsl('--warn', 0.85) : hsl('--bad', 0.75)
    );

    const bar = new Chart(barRef.current, {
      type: 'bar',
      data: {
        labels: topicLabels,
        datasets: [
          {
            label: 'Média (%)',
            data: topicData,
            borderWidth: 0,
            borderRadius: 6,
            backgroundColor: barColors
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => ` ${ctx.parsed.y}%` } }
        },
        scales: baseScales
      }
    });

    const radar = new Chart(radarRef.current, {
      type: 'radar',
      data: {
        labels: topicLabels,
        datasets: [
          {
            label: 'Domínio (%)',
            data: topicData,
            borderColor: accent,
            backgroundColor: accentFill,
            pointBackgroundColor: accent,
            pointRadius: 3,
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => ` ${ctx.parsed.r}%` } }
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 25,
              color: mutedColor,
              font: { size: 10 },
              backdropColor: 'transparent'
            },
            grid: { color: gridColor },
            pointLabels: { color: textColor, font: { size: 11 } },
            angleLines: { color: gridColor }
          }
        }
      }
    });

    return () => {
      line.destroy();
      bar.destroy();
      radar.destroy();
    };
  }, [lineLabels, lineData, topicLabels, topicData, avgLine]);

  return (
    <div className="grid gap-3 md:grid-cols-3">
      <div className="rounded-2xl border border-line/70 bg-card/40 p-3">
        <div className="text-xs font-extrabold text-text">Tendência (últimas 30 tentativas)</div>
        <div className="mt-2 h-48">
          <canvas ref={lineRef} />
        </div>
      </div>
      <div className="rounded-2xl border border-line/70 bg-card/40 p-3">
        <div className="text-xs font-extrabold text-text">Média por tópico</div>
        <div className="mt-2 h-48">
          <canvas ref={barRef} />
        </div>
      </div>
      <div className="rounded-2xl border border-line/70 bg-card/40 p-3">
        <div className="text-xs font-extrabold text-text">Radar de domínio</div>
        <div className="mt-2 h-48">
          <canvas ref={radarRef} />
        </div>
      </div>
    </div>
  );
}
