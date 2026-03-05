'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Mode = 'practice' | 'exam' | 'reviewWrong';

type Props = {
  topics: string[];
  topic: string;
  limit: number;
  mode: Mode;
  loading: boolean;
  onChangeTopic: (t: string) => void;
  onChangeLimit: (n: number) => void;
  onChangeMode: (m: Mode) => void;
  onStart: () => void;
  onQuickExam: () => void;
  onReviewWrong: () => void;
};

const MODES: { value: Mode; label: string; desc: string; icon: string }[] = [
  { value: 'practice', label: 'Prática', desc: 'Estude por tópico, sem pressão', icon: '📚' },
  { value: 'exam', label: 'Simulado', desc: 'Estilo prova, mede domínio real', icon: '🎯' },
  { value: 'reviewWrong', label: 'Revisar erradas', desc: 'Foca nas questões que você errou', icon: '🔁' }
];

const LIMITS = [5, 8, 10, 12, 15, 20];

export function QuizSetup({
  topics, topic, limit, mode, loading,
  onChangeTopic, onChangeLimit, onChangeMode, onStart, onQuickExam, onReviewWrong
}: Props) {
  return (
    <div className="grid gap-4">
      {/* Modo */}
      <div>
        <div className="mb-2 text-xs font-bold text-muted">Modo de estudo</div>
        <div className="grid gap-2 sm:grid-cols-3">
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => onChangeMode(m.value)}
              className={cn(
                'flex flex-col gap-1 rounded-2xl border p-3 text-left transition',
                mode === m.value
                  ? 'border-accent/60 bg-accent/10 ring-1 ring-accent/40'
                  : 'border-line/60 bg-card/30 hover:bg-card/50'
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{m.icon}</span>
                <span className="text-sm font-extrabold text-text">{m.label}</span>
              </div>
              <span className="text-xs text-muted">{m.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tópico + Quantidade */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-bold text-muted">Tópico</label>
          <select
            className="mt-1 w-full rounded-2xl border border-line/70 bg-card/40 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            value={topic}
            onChange={(e) => onChangeTopic(e.target.value)}
          >
            <option value="">Todos os tópicos</option>
            {topics.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-muted">Quantidade de questões</label>
          <div className="mt-1 flex flex-wrap gap-2">
            {LIMITS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChangeLimit(n)}
                className={cn(
                  'h-9 min-w-[2.5rem] rounded-xl border px-3 text-sm font-bold transition',
                  limit === n
                    ? 'border-accent/60 bg-accent/15 text-text ring-1 ring-accent/40'
                    : 'border-line/60 bg-card/30 text-muted hover:bg-card/50 hover:text-text'
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={onStart} disabled={loading} className="flex-1 sm:flex-none">
          {loading ? 'Carregando...' : 'Iniciar Quiz'}
        </Button>
        <Button variant="ghost" onClick={onQuickExam} disabled={loading}>
          Simulado rápido (10)
        </Button>
        <Button variant="ghost" onClick={onReviewWrong} disabled={loading}>
          Revisar erradas
        </Button>
      </div>

      <div className="rounded-2xl border border-line/70 bg-card/40 p-3 text-xs text-muted">
        <b className="text-text">Dica:</b> use "Simulado" para medir domínio real. Depois rode "Revisar erradas" no dia seguinte — a diferença é notável.
      </div>
    </div>
  );
}
