'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';

type StepId = 'push' | 'swap1' | 'swap2' | 'pop';

type Step = {
  id: StepId;
  title: string;
  desc: string;
  label: string;
};

const STEPS: Step[] = [
  {
    id: 'push',
    title: 'PE de entrada (Push)',
    desc: 'O pacote IP entra na rede do provedor. O PE identifica o serviço (ex.: VRF) e **coloca** um label (push).',
    label: 'Push'
  },
  {
    id: 'swap1',
    title: 'Roteador P (Swap)',
    desc: 'No core, o roteador P não precisa “entender” o serviço. Ele apenas **troca** o label (swap) e encaminha.',
    label: 'Swap'
  },
  {
    id: 'swap2',
    title: 'Roteador P (Swap)',
    desc: 'Outro P faz a mesma coisa: **swap** do label e segue o caminho do LSP.',
    label: 'Swap'
  },
  {
    id: 'pop',
    title: 'PE de saída (Pop)',
    desc: 'Perto do destino, o label é **removido** (pop). O PE entrega o pacote IP para a VRF/interface correta.',
    label: 'Pop'
  }
];

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line/40 bg-bg/25 px-2 py-0.5 text-[11px] font-bold text-text">
      {children}
    </span>
  );
}

export function InteractiveMplsLabelPath() {
  const [active, setActive] = useState<StepId>('push');
  const step = useMemo(() => STEPS.find((s) => s.id === active)!, [active]);

  const packetRef = useRef<SVGGElement | null>(null);
  const packetX = (id: StepId) => (id === 'push' ? 165 : id === 'swap1' ? 385 : id === 'swap2' ? 585 : 785);

  useEffect(() => {
    // Smooth animation instead of jumping
    const x = packetX(active);
    if (packetRef.current) {
      gsap.to(packetRef.current, { duration: 0.35, x: x - 165, ease: 'power2.out' });
    }
  }, [active]);

  const on = (id: StepId) => active === id;
  const edge = (id: StepId) => (on(id) ? 'stroke-accent' : 'stroke-line/60');
  const node = (id: StepId) =>
    on(id)
      ? 'border-accent bg-card/20 text-text'
      : 'border-line/40 bg-bg/15 text-muted hover:text-text hover:bg-card/15';

  return (
    <div className="rounded-2xl border border-line/40 bg-card/10 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-extrabold text-text">Diagrama interativo: caminho do label (MPLS)</div>
        <Badge>passe o mouse / clique</Badge>
      </div>

      <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* Diagram */}
        <div className="min-w-0">
          <div className="overflow-hidden rounded-2xl border border-line/40 bg-bg/25">
            <svg viewBox="0 0 980 260" className="h-auto w-full">
              {/* edges */}
              <path d="M160 130 L360 130" className={`fill-none stroke-[8] ${edge('push')}`} />
              <path d="M360 130 L560 130" className={`fill-none stroke-[8] ${edge('swap1')}`} />
              <path d="M560 130 L760 130" className={`fill-none stroke-[8] ${edge('swap2')}`} />

              {/* hint labels */}
              <text x="250" y="105" className="fill-current text-[18px]" opacity="0.75">LSP</text>
              <text x="460" y="105" className="fill-current text-[18px]" opacity="0.75">LSP</text>
              <text x="660" y="105" className="fill-current text-[18px]" opacity="0.75">LSP</text>

              {/* nodes */}
              <g>
                <circle cx="140" cy="130" r="54" className="fill-card" opacity="0.18" />
                <circle cx="140" cy="130" r="52" className={on('push') ? 'fill-accent' : 'fill-line'} opacity={on('push') ? 0.25 : 0.15} />
                <text x="140" y="128" textAnchor="middle" className="fill-current text-[18px] font-bold">PE</text>
                <text x="140" y="154" textAnchor="middle" className="fill-current text-[14px]" opacity="0.75">Entrada</text>
              </g>

              <g>
                <circle cx="360" cy="130" r="48" className={on('swap1') ? 'fill-accent' : 'fill-line'} opacity={on('swap1') ? 0.25 : 0.12} />
                <text x="360" y="136" textAnchor="middle" className="fill-current text-[18px] font-bold">P</text>
              </g>

              <g>
                <circle cx="560" cy="130" r="48" className={on('swap2') ? 'fill-accent' : 'fill-line'} opacity={on('swap2') ? 0.25 : 0.12} />
                <text x="560" y="136" textAnchor="middle" className="fill-current text-[18px] font-bold">P</text>
              </g>

              <g>
                <circle cx="780" cy="130" r="54" className="fill-card" opacity="0.18" />
                <circle cx="780" cy="130" r="52" className={on('pop') ? 'fill-accent' : 'fill-line'} opacity={on('pop') ? 0.25 : 0.15} />
                <text x="780" y="128" textAnchor="middle" className="fill-current text-[18px] font-bold">PE</text>
                <text x="780" y="154" textAnchor="middle" className="fill-current text-[14px]" opacity="0.75">Saída</text>
              </g>

              {/* packet */}
              <g ref={packetRef} opacity="0.95">
                <rect x={165} y="92" width="120" height="46" rx="12" className="fill-bg" />
                <rect x={165} y="92" width="120" height="46" rx="12" className="stroke-line/40" fill="none" />
                <text x={225} y="120" textAnchor="middle" className="fill-current text-[14px] font-bold">
                  {step.label}
                </text>
              </g>
            </svg>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {STEPS.map((s) => (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                onMouseEnter={() => setActive(s.id)}
                className={`rounded-xl border px-3 py-2 text-left text-sm transition ${node(s.id)}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-extrabold">{s.label}</div>
                  <span className="text-xs opacity-80">{s.id.toUpperCase()}</span>
                </div>
                <div className="mt-1 text-xs opacity-85">{s.title}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Explanation */}
        <div className="min-w-0 rounded-2xl border border-line/40 bg-bg/25 p-4">
          <div className="text-xs font-extrabold text-muted">Passo selecionado</div>
          <div className="mt-1 text-base font-extrabold text-text">{step.title}</div>
          <p className="mt-2 text-sm leading-7 text-muted">{step.desc.replaceAll('**', '')}</p>

          <div className="mt-3 rounded-xl border border-line/30 bg-card/10 p-3">
            <div className="text-xs font-extrabold text-text">Dica NOC</div>
            <div className="mt-1 text-xs leading-6 text-muted">
              Se o tráfego "some" numa L3VPN, normalmente o problema está em:
              <ul className="ml-4 list-disc">
                <li>VRF/RT (import/export)</li>
                <li>MP-BGP (VPNv4) sem rota</li>
                <li>LDP/LSP quebrado no core</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
