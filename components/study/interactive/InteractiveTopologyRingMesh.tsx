'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

type Mode = 'normal' | 'falha';

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line/40 bg-bg/25 px-2 py-0.5 text-[11px] font-bold text-text">
      {children}
    </span>
  );
}

export function InteractiveTopologyRingMesh() {
  const [mode, setMode] = useState<Mode>('normal');
  const fail = mode === 'falha';

  const ringHintRef = useRef<SVGGElement | null>(null);
  const meshHintRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    const a = fail ? 1 : 0;
    if (ringHintRef.current) gsap.to(ringHintRef.current, { opacity: a, duration: 0.25, ease: 'power2.out' });
    if (meshHintRef.current) gsap.to(meshHintRef.current, { opacity: a, duration: 0.25, ease: 'power2.out' });
  }, [fail]);

  return (
    <div className="rounded-2xl border border-line/40 bg-card/10 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-extrabold text-text">Topologias (interativo): Anel e Malha parcial</div>
        <div className="flex items-center gap-2">
          <Pill>{fail ? 'Simulação: link falhou' : 'Normal'}</Pill>
          <button
            onClick={() => setMode((m) => (m === 'normal' ? 'falha' : 'normal'))}
            className="rounded-xl border border-line/40 bg-bg/25 px-3 py-1.5 text-xs font-extrabold text-text hover:bg-card/15"
          >
            {fail ? 'Voltar ao normal' : 'Simular falha de link'}
          </button>
        </div>
      </div>

      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        {/* Ring */}
        <div className="rounded-2xl border border-line/40 bg-bg/25 p-3">
          <div className="flex items-center justify-between">
            <div className="text-sm font-extrabold text-text">Anel</div>
            <span className="text-xs text-muted">(failover simples)</span>
          </div>
          <svg viewBox="0 0 520 260" className="mt-2 h-auto w-full">
            {/* edges */}
            <path d="M120 60 L400 60" className={`fill-none stroke-[10] ${fail ? 'stroke-line/50' : 'stroke-accent/80'}`} />
            {/* failing edge */}
            <path
              d="M400 60 L400 200"
              className={`fill-none stroke-[10] ${fail ? 'stroke-bad' : 'stroke-accent/80'}`}
              strokeDasharray={fail ? '12 10' : undefined}
            />
            <path d="M400 200 L120 200" className={`fill-none stroke-[10] ${fail ? 'stroke-accent' : 'stroke-accent/80'}`} />
            <path d="M120 200 L120 60" className={`fill-none stroke-[10] ${fail ? 'stroke-accent' : 'stroke-accent/80'}`} />

            {/* reroute arrow */}
            <g ref={ringHintRef} opacity={0}>
                <path d="M410 100 C 455 130, 455 130, 410 160" className="fill-none stroke-accent stroke-[6]" />
                <polygon points="410,160 434,156 424,178" className="fill-accent" />
                <text x="456" y="136" className="fill-current text-[12px]" opacity="0.8">
                  Tráfego vai pelo outro lado
                </text>
            </g>

            {/* nodes */}
            {[
              { x: 120, y: 60, t: 'A' },
              { x: 400, y: 60, t: 'B' },
              { x: 400, y: 200, t: 'C' },
              { x: 120, y: 200, t: 'D' }
            ].map((n) => (
              <g key={n.t}>
                <circle cx={n.x} cy={n.y} r="30" className="fill-card" opacity="0.18" />
                <circle cx={n.x} cy={n.y} r="28" className="fill-line" opacity="0.15" />
                <text x={n.x} y={n.y + 6} textAnchor="middle" className="fill-current text-[18px] font-extrabold">
                  {n.t}
                </text>
              </g>
            ))}
          </svg>

          <div className="mt-2 text-xs leading-6 text-muted">
            <ul className="ml-4 list-disc">
              <li><span className="font-bold text-text">Vantagem</span>: redundância simples (um link cai, contorna).</li>
              <li><span className="font-bold text-text">Risco</span>: segunda falha no anel = impacto grande.</li>
            </ul>
          </div>
        </div>

        {/* Partial mesh */}
        <div className="rounded-2xl border border-line/40 bg-bg/25 p-3">
          <div className="flex items-center justify-between">
            <div className="text-sm font-extrabold text-text">Malha parcial</div>
            <span className="text-xs text-muted">(mais caminhos)</span>
          </div>

          <svg viewBox="0 0 520 260" className="mt-2 h-auto w-full">
            {/* edges */}
            <path d="M120 130 L260 60" className="fill-none stroke-[10] stroke-accent/80" />
            <path d="M260 60 L400 130" className="fill-none stroke-[10] stroke-accent/80" />
            <path d="M120 130 L260 200" className="fill-none stroke-[10] stroke-accent/80" />
            <path d="M260 200 L400 130" className="fill-none stroke-[10] stroke-accent/80" />
            <path d="M120 130 L400 130" className={`fill-none stroke-[10] ${fail ? 'stroke-line/50' : 'stroke-accent/80'}`} />

            <g ref={meshHintRef} opacity={0}>
                <text x="260" y="24" textAnchor="middle" className="fill-current text-[12px]" opacity="0.85">
                  Mesmo com falha no caminho direto, existem alternativas
                </text>
                <path d="M170 128 C 220 112, 310 112, 350 128" className="fill-none stroke-accent stroke-[6]" />
            </g>

            {/* nodes */}
            {[
              { x: 120, y: 130, t: 'A' },
              { x: 260, y: 60, t: 'B' },
              { x: 400, y: 130, t: 'C' },
              { x: 260, y: 200, t: 'D' }
            ].map((n) => (
              <g key={n.t}>
                <circle cx={n.x} cy={n.y} r="30" className="fill-card" opacity="0.18" />
                <circle cx={n.x} cy={n.y} r="28" className="fill-line" opacity="0.15" />
                <text x={n.x} y={n.y + 6} textAnchor="middle" className="fill-current text-[18px] font-extrabold">
                  {n.t}
                </text>
              </g>
            ))}
          </svg>

          <div className="mt-2 text-xs leading-6 text-muted">
            <ul className="ml-4 list-disc">
              <li><span className="font-bold text-text">Vantagem</span>: mais rotas → melhor resiliência e capacidade.</li>
              <li><span className="font-bold text-text">Custo</span>: mais links/equipamentos e mais planejamento.</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-3 text-xs text-muted">
        Dica: redundância real exige diversidade física (rotas diferentes), não só “dois links no mesmo caminho”.
      </div>
    </div>
  );
}
