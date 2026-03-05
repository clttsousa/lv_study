'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';

type Mode = 'normal' | 'rx-low' | 'dirty' | 'hot';

type DomSnapshot = {
  mode: Mode;
  title: string;
  hint: string;
  values: {
    tx_dbm: number;
    rx_dbm: number;
    temp_c: number;
    bias_ma: number;
  };
  notes: { key: string; label: string; detail: string }[];
};

const SNAPSHOTS: DomSnapshot[] = [
  {
    mode: 'normal',
    title: 'Normal',
    hint: 'Tudo dentro do esperado: sem erros e sem flaps.',
    values: { tx_dbm: -1.2, rx_dbm: -2.6, temp_c: 42, bias_ma: 38 },
    notes: [
      { key: 'rx', label: 'RX ok', detail: 'Potência recebida está confortável e estável.' },
      { key: 'temp', label: 'Temperatura ok', detail: 'Temperatura dentro do normal para o rack/ambiente.' },
      { key: 'tx', label: 'TX ok', detail: 'Transmissão estável (sem “gritar” potência nem muito fraca).' },
      { key: 'bias', label: 'Bias ok', detail: 'Corrente do laser normal (sem sinal de envelhecimento).' },
    ],
  },
  {
    mode: 'rx-low',
    title: 'RX muito baixo',
    hint: 'Típico de rompimento, atenuação alta, conector sujo ou emenda ruim.',
    values: { tx_dbm: -0.8, rx_dbm: -18.9, temp_c: 44, bias_ma: 40 },
    notes: [
      { key: 'rx', label: 'RX crítico', detail: 'RX perto do limite: tende a gerar CRC, perda e flaps.' },
      { key: 'sus', label: 'Suspeitos', detail: 'Patch sujo, conector ruim, atenuação na rota, DWDM/canal.' },
      { key: 'next', label: 'Próximo passo', detail: 'Limpeza/inspeção + medir perda + testar SFP/patch.' },
    ],
  },
  {
    mode: 'dirty',
    title: 'Intermitência por sujeira/contato',
    hint: 'Valores “até parecem ok”, mas variam e geram erros intermitentes.',
    values: { tx_dbm: -1.0, rx_dbm: -6.5, temp_c: 41, bias_ma: 39 },
    notes: [
      { key: 'rx', label: 'RX oscilando', detail: 'Oscilação pequena pode virar CRC/erro sob carga.' },
      { key: 'sym', label: 'Sinais', detail: 'CRC sobe, flaps raros, queixa “vai e volta”.' },
      { key: 'fix', label: 'Correção', detail: 'Limpeza, troca de patch/cordão, revisar acomodação.' },
    ],
  },
  {
    mode: 'hot',
    title: 'Temperatura alta',
    hint: 'Pode causar flaps aleatórios, queda de performance e morte do módulo.',
    values: { tx_dbm: -0.9, rx_dbm: -3.8, temp_c: 78, bias_ma: 56 },
    notes: [
      { key: 'temp', label: 'Temp alta', detail: 'Acima do normal: verificar fluxo de ar e poeira.' },
      { key: 'bias', label: 'Bias subindo', detail: 'Laser “forçando” para manter potência: sinal de stress/envelhecimento.' },
      { key: 'fix', label: 'Correção', detail: 'Melhorar refrigeração, trocar SFP, validar fonte/ventilação.' },
    ],
  },
];

function fmtDbm(v: number) {
  return `${v.toFixed(1)} dBm`;
}

export function InteractiveSfpDom() {
  const [mode, setMode] = useState<Mode>('normal');
  const snap = useMemo(() => SNAPSHOTS.find(s => s.mode === mode)!, [mode]);

  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!panelRef.current) return;
    gsap.fromTo(
      panelRef.current.querySelectorAll('[data-anim="dom"]'),
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.22, stagger: 0.03, ease: 'power2.out' }
    );
  }, [mode]);

  return (
    <div ref={panelRef} className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-sm font-medium text-text">DOM interativo — {snap.title}</div>
          <div className="text-xs text-muted">{snap.hint}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {SNAPSHOTS.map(s => (
            <button
              key={s.mode}
              onClick={() => setMode(s.mode)}
              className={[
                'rounded-lg border px-3 py-1 text-xs',
                s.mode === mode ? 'border-text bg-muted/20 text-text' : 'border-border text-muted hover:bg-muted/10',
              ].join(' ')}
              type="button"
            >
              {s.title}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <div data-anim="dom" className="rounded-lg border border-border p-3">
          <div className="text-[11px] text-muted">TX Power</div>
          <div className="mt-1 text-sm font-semibold text-text">{fmtDbm(snap.values.tx_dbm)}</div>
        </div>
        <div data-anim="dom" className="rounded-lg border border-border p-3">
          <div className="text-[11px] text-muted">RX Power</div>
          <div className="mt-1 text-sm font-semibold text-text">{fmtDbm(snap.values.rx_dbm)}</div>
        </div>
        <div data-anim="dom" className="rounded-lg border border-border p-3">
          <div className="text-[11px] text-muted">Temp</div>
          <div className="mt-1 text-sm font-semibold text-text">{snap.values.temp_c.toFixed(0)}°C</div>
        </div>
        <div data-anim="dom" className="rounded-lg border border-border p-3">
          <div className="text-[11px] text-muted">Laser Bias</div>
          <div className="mt-1 text-sm font-semibold text-text">{snap.values.bias_ma.toFixed(0)} mA</div>
        </div>
      </div>

      <div className="mt-4 grid gap-2 md:grid-cols-3">
        {snap.notes.map(n => (
          <div data-anim="dom" key={n.key} className="rounded-lg border border-border bg-muted/10 p-3">
            <div className="text-xs font-medium text-text">{n.label}</div>
            <div className="mt-1 text-xs text-muted">{n.detail}</div>
          </div>
        ))}
      </div>

      <div className="mt-3 text-[11px] text-muted">
        Dica: compare DOM com <span className="text-text">CRC</span>, <span className="text-text">flaps</span> e{' '}
        <span className="text-text">perda</span>. DOM “ok” não garante enlace saudável (pode ser microbursts, MTU, fila).
      </div>
    </div>
  );
}
