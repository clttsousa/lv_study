'use client';

import { useMemo, useState } from 'react';

export type ScenarioChoice = {
  id?: string;
  label: string;
  feedback?: string;
  correct?: boolean;
  next?: string;
};

export type ScenarioNode = {
  id: string;
  title?: string;
  context?: string;
  question?: string;
  text?: string;
  choices: ScenarioChoice[];
};

export function ScenarioSim({ title = "Cenário", nodes, startId = "start" }: { title?: string; nodes: ScenarioNode[]; startId?: string }) {
  const map = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const [nodeId, setNodeId] = useState(startId);
  const [picked, setPicked] = useState<string | null>(null);

  const node = map.get(nodeId);
  if (!node) return null;

  const chosen = node.choices.find((c) => (c.id ?? c.label) === picked);

  function reset() {
    setNodeId(startId);
    setPicked(null);
  }

  function choose(id: string) {
    setPicked(id);
  }

  function next() {
    if (!chosen?.next) return;
    setNodeId(chosen.next);
    setPicked(null);
  }

  return (
    <div className="rounded-2xl border border-line/40 bg-card/10 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-extrabold text-text">{title}</div>
        <button
          onClick={reset}
          className="rounded-xl border border-line/40 bg-bg/25 px-3 py-1.5 text-xs font-extrabold text-text hover:bg-card/15"
        >
          Reiniciar
        </button>
      </div>

      <div className="mt-3 rounded-2xl border border-line/40 bg-bg/25 p-4">
        <div className="text-xs font-extrabold text-muted">{node.title}</div>
        <div className="mt-2 text-sm leading-7 text-muted">{node.context}</div>
        <div className="mt-4 text-sm font-extrabold text-text">{node.question}</div>

        <div className="mt-3 grid gap-2">
          {node.choices.map((c) => {
            const cId = c.id ?? c.label;
            const selected = picked === cId;
            const tone = selected
              ? c.correct
                ? 'border-good bg-good/10 text-text'
                : 'border-bad bg-bad/10 text-text'
              : 'border-line/40 bg-card/10 text-muted hover:text-text hover:bg-card/15';
            return (
              <button
                key={cId}
                onClick={() => choose(cId)}
                className={`rounded-xl border px-3 py-2 text-left text-sm transition ${tone}`}
              >
                <div className="font-extrabold">{c.label}</div>
              </button>
            );
          })}
        </div>

        {chosen ? (
          <div className="mt-4 rounded-xl border border-line/30 bg-bg/20 p-3">
            <div className="text-xs font-extrabold text-text">Consequência</div>
            <div className="mt-1 text-xs leading-6 text-muted">{chosen.feedback}</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {chosen.next ? (
                <button
                  onClick={next}
                  className="rounded-xl border border-line/40 bg-accent px-3 py-1.5 text-xs font-extrabold text-bg hover:opacity-90"
                >
                  Continuar
                </button>
              ) : (
                <span className="inline-flex items-center rounded-xl border border-line/40 bg-card/10 px-3 py-1.5 text-xs font-extrabold text-text">
                  Fim do cenário
                </span>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
