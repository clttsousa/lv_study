'use client';

import { useMemo, useState } from 'react';

type Candidate = {
  id: string;
  name: string;
  localPref: number;
  asPathLen: number;
  med: number;
  origin: 'IGP' | 'EGP' | 'INCOMPLETE';
  eBGP: boolean;
};

const CANDIDATES: Candidate[] = [
  { id: 'a', name: 'Rota A (Upstream 1)', localPref: 100, asPathLen: 3, med: 0, origin: 'IGP', eBGP: true },
  { id: 'b', name: 'Rota B (IX / Peering)', localPref: 150, asPathLen: 4, med: 0, origin: 'IGP', eBGP: true },
  { id: 'c', name: 'Rota C (Upstream 2)', localPref: 120, asPathLen: 2, med: 50, origin: 'IGP', eBGP: true },
];

function scoreExplain(winner: Candidate) {
  return [
    `Vencedora: ${winner.name}`,
    `1) LocalPref maior geralmente ganha (política interna).`,
    `2) Se empatar, AS-PATH menor tende a ganhar.`,
    `3) MED é comparado em cenários específicos (mesmo AS vizinho, etc.).`,
    `4) eBGP normalmente vence iBGP se empatar nos critérios anteriores.`,
  ];
}

export function InteractiveBgpBestPath() {
  const [pick, setPick] = useState<string>('b');
  const winner = useMemo(() => CANDIDATES.find(c => c.id === pick)!, [pick]);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-1">
        <div className="text-sm font-medium text-text">BGP — escolha do melhor caminho (interativo)</div>
        <div className="text-xs text-muted">
          Selecione uma rota e veja por que ela pode ser escolhida (modelo simplificado focado no dia a dia do NOC).
        </div>
      </div>

      <div className="mt-4 grid gap-2">
        {CANDIDATES.map(c => (
          <label
            key={c.id}
            className={[
              'flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-3 text-xs',
              c.id === pick ? 'border-text bg-muted/20' : 'border-border hover:bg-muted/10',
            ].join(' ')}
          >
            <div className="min-w-0">
              <div className="font-medium text-text">{c.name}</div>
              <div className="mt-1 text-muted">
                LocalPref <span className="text-text">{c.localPref}</span> · AS-PATH{' '}
                <span className="text-text">{c.asPathLen}</span> · MED <span className="text-text">{c.med}</span> · Origin{' '}
                <span className="text-text">{c.origin}</span>
              </div>
            </div>
            <input
              type="radio"
              name="bgp-bestpath"
              className="mt-1"
              checked={c.id === pick}
              onChange={() => setPick(c.id)}
            />
          </label>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-border bg-muted/10 p-3">
        <div className="text-xs font-medium text-text">Explicação</div>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted">
          {scoreExplain(winner).map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
        <div className="mt-2 text-[11px] text-muted">
          Observação: o algoritmo real tem mais etapas (weight, communities, IGP cost, router-id, etc.). Aqui é o “core”
          do raciocínio operacional.
        </div>
      </div>
    </div>
  );
}
