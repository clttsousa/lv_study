'use client';

import { useEffect, useMemo, useReducer, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useSearchParams } from 'next/navigation';
import { QuizResultChart } from '@/components/quiz/QuizResultChart';
import { TimerDisplay } from '@/components/quiz/TimerDisplay';
import { DifficultyBadge } from '@/components/quiz/DifficultyBadge';
import { ScoreBar } from '@/components/quiz/ScoreBar';
import { QuizSetup } from '@/components/quiz/QuizSetup';

type Question = {
  id: string;
  topic: string;
  prompt: string;
  options: string[];
  difficulty: string;
  tags: string[];
};

type DetailedResult = {
  questionId: string;
  topic: string;
  prompt: string;
  options: string[];
  chosenIndex: number;
  correctIndex: number;
  ok: boolean;
  explanation: string;
  difficulty?: string;
  tags?: string[];
};

type Mode = 'practice' | 'exam' | 'reviewWrong';

type State = {
  topics: string[];
  topic: string;
  limit: number;
  mode: Mode;
  step: 'setup' | 'quiz' | 'review';
  cursor: number;
  loading: boolean;
  submitting: boolean;
  questions: Question[];
  answers: Record<string, number>;
  startedAt: number | null;
  result: null | { score: number; total: number; detailed: DetailedResult[] };
  error: string;
  confirmFinish: boolean;
};

type Action =
  | { type: 'TOPICS_LOADED'; topics: string[] }
  | { type: 'SET_SETUP'; patch: Partial<Pick<State, 'topic' | 'limit' | 'mode'>> }
  | { type: 'LOAD_START' }
  | { type: 'LOAD_SUCCESS'; questions: Question[] }
  | { type: 'LOAD_ERROR'; error: string }
  | { type: 'ANSWER'; questionId: string; chosenIndex: number }
  | { type: 'NAV'; dir: 'next' | 'prev' }
  | { type: 'GOTO'; index: number }
  | { type: 'GO_SETUP' }
  | { type: 'RESET' }
  | { type: 'OPEN_CONFIRM' }
  | { type: 'CLOSE_CONFIRM' }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_SUCCESS'; result: State['result'] }
  | { type: 'SUBMIT_ERROR'; error: string };

const DEFAULT_LIMIT = 10;

const initialState: State = {
  topics: [],
  topic: '',
  limit: DEFAULT_LIMIT,
  mode: 'practice',
  step: 'setup',
  cursor: 0,
  loading: false,
  submitting: false,
  questions: [],
  answers: {},
  startedAt: null,
  result: null,
  error: '',
  confirmFinish: false
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'TOPICS_LOADED':
      return { ...state, topics: action.topics };
    case 'SET_SETUP':
      return { ...state, ...action.patch };
    case 'LOAD_START':
      return { ...state, loading: true, error: '', result: null, answers: {}, questions: [], cursor: 0 };
    case 'LOAD_SUCCESS':
      return { ...state, loading: false, questions: action.questions, cursor: 0, step: 'quiz', startedAt: Date.now(), confirmFinish: false };
    case 'LOAD_ERROR':
      return { ...state, loading: false, step: 'setup', error: action.error };
    case 'ANSWER':
      return { ...state, answers: { ...state.answers, [action.questionId]: action.chosenIndex } };
    case 'NAV': {
      const next = action.dir === 'next' ? state.cursor + 1 : state.cursor - 1;
      return { ...state, cursor: clamp(next, 0, Math.max(0, state.questions.length - 1)) };
    }
    case 'GOTO':
      return { ...state, cursor: clamp(action.index, 0, Math.max(0, state.questions.length - 1)) };
    case 'GO_SETUP':
      return { ...state, step: 'setup', error: '' };
    case 'RESET':
      return { ...state, step: 'setup', cursor: 0, questions: [], answers: {}, result: null, error: '', startedAt: null };
    case 'OPEN_CONFIRM':
      return { ...state, confirmFinish: true };
    case 'CLOSE_CONFIRM':
      return { ...state, confirmFinish: false };
    case 'SUBMIT_START':
      return { ...state, submitting: true, error: '' };
    case 'SUBMIT_SUCCESS':
      return { ...state, submitting: false, result: action.result, step: 'review', confirmFinish: false };
    case 'SUBMIT_ERROR':
      return { ...state, submitting: false, error: action.error };
    default:
      return state;
  }
}

type SavedSetup = { topic: string; limit: number; mode: Mode };
type SavedSession = {
  createdAt: number;
  questionIds: string[];
  answers: Record<string, number>;
  cursor: number;
  startedAt: number | null;
  topic: string;
  limit: number;
  mode: Mode;
};

function safeJsonParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}

export default function QuizClient() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const reduceMotion = useReducedMotion();
  const [resume, setResume] = useState<SavedSession | null>(null);
  const sp = useSearchParams();

  const unansweredCount = useMemo(
    () => state.questions.filter((q) => state.answers[q.id] === undefined).length,
    [state.questions, state.answers]
  );
  const answered = useMemo(
    () => state.questions.filter((q) => state.answers[q.id] !== undefined).length,
    [state.questions, state.answers]
  );
  const skippedCount = useMemo(
    () => state.questions.filter((q) => state.answers[q.id] === -1).length,
    [state.questions, state.answers]
  );

  const pct = state.questions.length ? Math.round((answered / state.questions.length) * 100) : 0;
  const current = state.questions[state.cursor];
  const currentChosen = current ? state.answers[current.id] : undefined;

  useEffect(() => {
    fetch('/api/topics')
      .then((r) => r.json())
      .then((d) => dispatch({ type: 'TOPICS_LOADED', topics: d.topics ?? [] }))
      .catch(() => dispatch({ type: 'TOPICS_LOADED', topics: [] }));
    try {
      const saved = safeJsonParse<SavedSetup>(window.localStorage.getItem('telecom-quiz-setup'));
      if (saved) dispatch({ type: 'SET_SETUP', patch: saved });
      const session = safeJsonParse<SavedSession>(window.localStorage.getItem('telecom-quiz-session'));
      if (session && Date.now() - session.createdAt < 1000 * 60 * 60 * 24) setResume(session);
    } catch {}
  }, []);

  useEffect(() => {
    const topic = sp.get('topic');
    const mode = sp.get('mode') as Mode | null;
    const limit = sp.get('limit');
    const patch: any = {};
    if (topic) patch.topic = topic;
    if (mode === 'practice' || mode === 'exam' || mode === 'reviewWrong') patch.mode = mode;
    if (limit && !Number.isNaN(Number(limit))) patch.limit = Number(limit);
    if (Object.keys(patch).length) dispatch({ type: 'SET_SETUP', patch });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  useEffect(() => {
    if (state.step !== 'setup') return;
    try {
      window.localStorage.setItem('telecom-quiz-setup', JSON.stringify({ topic: state.topic, limit: state.limit, mode: state.mode }));
    } catch {}
  }, [state.step, state.topic, state.limit, state.mode]);

  useEffect(() => {
    if (state.step !== 'quiz' || !state.questions.length) return;
    try {
      window.localStorage.setItem('telecom-quiz-session', JSON.stringify({
        createdAt: Date.now(),
        questionIds: state.questions.map((q) => q.id),
        answers: state.answers,
        cursor: state.cursor,
        startedAt: state.startedAt,
        topic: state.topic,
        limit: state.limit,
        mode: state.mode
      }));
    } catch {}
  }, [state.step, state.questions, state.answers, state.cursor, state.startedAt, state.topic, state.limit, state.mode]);

  useEffect(() => {
    if (state.step !== 'quiz' || !current) return;
    function isTypingTarget(t: any) {
      const tag = (t?.tagName ?? '').toLowerCase();
      return tag === 'input' || tag === 'select' || tag === 'textarea' || t?.isContentEditable;
    }
    function onKey(e: KeyboardEvent) {
      if (!current) return;
      if (isTypingTarget(e.target)) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); dispatch({ type: 'NAV', dir: 'prev' }); }
      if (e.key === 'ArrowRight') { e.preventDefault(); dispatch({ type: 'NAV', dir: 'next' }); }
      if (e.key === 'Enter') { e.preventDefault(); dispatch({ type: 'NAV', dir: 'next' }); }
      if (e.key.toLowerCase() === 's') { e.preventDefault(); dispatch({ type: 'ANSWER', questionId: current.id, chosenIndex: -1 }); }
      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (unansweredCount > 0) dispatch({ type: 'OPEN_CONFIRM' });
        else submit();
      }
      const n = Number(e.key);
      if (!Number.isNaN(n) && n >= 1 && n <= current.options.length) {
        e.preventDefault();
        dispatch({ type: 'ANSWER', questionId: current.id, chosenIndex: n - 1 });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.step, current, unansweredCount]);

  async function loadQuestions(nextMode?: Mode) {
    dispatch({ type: 'LOAD_START' });
    try {
      const params = new URLSearchParams();
      params.set('limit', String(state.limit));
      params.set('shuffle', 'true');
      params.set('mode', nextMode ?? state.mode);
      if (state.topic) params.set('topic', state.topic);
      const r = await fetch(`/api/questions?${params.toString()}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d?.error ?? 'Falha ao carregar');
      dispatch({ type: 'LOAD_SUCCESS', questions: d.questions ?? [] });
    } catch (e: any) {
      dispatch({ type: 'LOAD_ERROR', error: e?.message ?? 'Erro ao carregar perguntas' });
    }
  }

  function clearResume() {
    try { window.localStorage.removeItem('telecom-quiz-session'); } catch {}
    setResume(null);
  }

  function resumeSession() {
    if (!resume) return;
    dispatch({ type: 'SET_SETUP', patch: { topic: resume.topic, limit: resume.limit, mode: resume.mode } });
    loadQuestions(resume.mode);
  }

  async function submit() {
    dispatch({ type: 'SUBMIT_START' });
    try {
      const durationMs = state.startedAt ? Date.now() - state.startedAt : 0;
      const r = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: state.mode,
          topic: state.topic || undefined,
          durationMs,
          answers: state.questions.map((q) => ({ questionId: q.id, chosenIndex: state.answers[q.id] ?? -1 }))
        })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d?.error ?? 'Falha ao enviar');
      try { window.localStorage.removeItem('telecom-quiz-session'); } catch {}
      dispatch({ type: 'SUBMIT_SUCCESS', result: { score: d.score, total: d.total, detailed: d.detailed } });
    } catch (e: any) {
      dispatch({ type: 'SUBMIT_ERROR', error: e?.message ?? 'Erro ao enviar respostas' });
    }
  }

  const hasAnyAnswer = answered > 0;
  const firstUnansweredIndex = useMemo(
    () => state.questions.findIndex((q) => state.answers[q.id] === undefined),
    [state.questions, state.answers]
  );

  useEffect(() => {
    if (state.step !== 'quiz' || !state.questions.length || !resume) return;
    const idSet = new Set(resume.questionIds);
    const overlap = state.questions.filter((q) => idSet.has(q.id)).length;
    if (overlap < Math.max(1, Math.floor(state.questions.length * 0.6))) return;
    for (const [qid, chosen] of Object.entries(resume.answers)) {
      if (state.questions.some((q) => q.id === qid)) {
        dispatch({ type: 'ANSWER', questionId: qid, chosenIndex: chosen });
      }
    }
    dispatch({ type: 'GOTO', index: clamp(resume.cursor ?? 0, 0, state.questions.length - 1) });
    setResume(null);
  }, [state.step, state.questions]);

  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  return (
    <div className="grid gap-4">
      {/* ── Header Card ── */}
      <Card className="hover:-translate-y-0.5">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Quiz interativo</h1>
              <p className="prose mt-2 text-muted">
                Pratique por tópico ou rode um simulado. O gabarito só aparece no final para reforçar a recuperação ativa.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>🧠 Retrieval practice</Badge>
              <Badge>🎯 Feedback no final</Badge>
              <Badge>🔁 Revisar erradas</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {state.error ? (
            <div role="alert" className="rounded-2xl border border-bad/30 bg-bad/10 p-4 text-sm text-bad">
              {state.error}
            </div>
          ) : null}

          {/* ── Setup ── */}
          {state.step === 'setup' ? (
            <div className="mt-2 grid gap-4">
              {resume ? (
                <div className="rounded-2xl border border-accent/30 bg-accent/10 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold">Quiz em andamento salvo</div>
                      <div className="mt-1 text-xs text-muted">
                        Tópico: <b className="text-text">{resume.topic || 'Todos'}</b> · Modo: <b className="text-text">{resume.mode}</b> · {Object.keys(resume.answers).length} respostas salvas
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="primary" onClick={resumeSession}>Retomar</Button>
                      <Button variant="ghost" onClick={clearResume}>Descartar</Button>
                    </div>
                  </div>
                </div>
              ) : null}

              <QuizSetup
                topics={state.topics}
                topic={state.topic}
                limit={state.limit}
                mode={state.mode}
                loading={state.loading}
                onChangeTopic={(t) => dispatch({ type: 'SET_SETUP', patch: { topic: t } })}
                onChangeLimit={(n) => dispatch({ type: 'SET_SETUP', patch: { limit: n } })}
                onChangeMode={(m) => dispatch({ type: 'SET_SETUP', patch: { mode: m } })}
                onStart={() => loadQuestions()}
                onQuickExam={() => { dispatch({ type: 'SET_SETUP', patch: { topic: '', limit: 10, mode: 'exam' } }); loadQuestions('exam'); }}
                onReviewWrong={() => { dispatch({ type: 'SET_SETUP', patch: { mode: 'reviewWrong' } }); loadQuestions('reviewWrong'); }}
              />

              {state.loading ? (
                <div className="grid gap-2">
                  <Skeleton className="h-20" />
                  <Skeleton className="h-20" />
                </div>
              ) : null}
            </div>
          ) : null}

          {/* ── Barra de progresso ── */}
          {state.step !== 'setup' && state.questions.length ? (
            <div className="mt-2 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                  <span>Pergunta <b className="text-text">{state.cursor + 1}</b> / <b className="text-text">{state.questions.length}</b></span>
                  <span>Respondidas: <b className="text-good">{answered}</b></span>
                  <span>Faltam: <b className="text-warn">{unansweredCount}</b></span>
                  {state.step === 'quiz' && <TimerDisplay startedAt={state.startedAt} stopped={false} />}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" onClick={() => dispatch({ type: 'GO_SETUP' })}>Configurar</Button>
                  <Button onClick={() => dispatch({ type: 'RESET' })}>Reiniciar</Button>
                </div>
              </div>
              <Progress value={pct} />

              {/* Paleta de navegação */}
              {state.step === 'quiz' ? (
                <div className="rounded-2xl border border-line/70 bg-card/30 p-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-muted">Navegar</div>
                    <div className="text-xs text-muted">Atalhos: 1–5 marcar · ←/→ navegar · S pular · F finalizar</div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {state.questions.map((q, idx) => {
                      const a = state.answers[q.id];
                      const isCurrent = idx === state.cursor;
                      const isAnswered = a !== undefined;
                      const isSkipped = a === -1;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => dispatch({ type: 'GOTO', index: idx })}
                          className={
                            'h-9 w-9 rounded-xl text-xs font-extrabold transition ring-1 ring-line/70 ' +
                            (isCurrent ? 'bg-accent/20 text-text ring-2 ring-accent/70'
                              : isAnswered ? (isSkipped ? 'bg-warn/15 text-text hover:bg-warn/20' : 'bg-good/15 text-text hover:bg-good/20')
                              : 'bg-bg/30 text-text/80 hover:bg-card/60')
                          }
                          aria-label={`Ir para a pergunta ${idx + 1}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* ── Questão atual ── */}
      {state.step === 'quiz' && current ? (
        <Card className="hover:-translate-y-0.5">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge>{current.topic}</Badge>
                <DifficultyBadge difficulty={current.difficulty} />
              </div>
              <span className="text-xs text-muted">
                Modo: <b className="text-text">{state.mode === 'exam' ? 'Simulado' : state.mode === 'reviewWrong' ? 'Revisão' : 'Prática'}</b>
              </span>
            </div>
            <h2 className="mt-3 text-lg font-extrabold leading-snug">
              {state.cursor + 1}. {current.prompt}
            </h2>
          </CardHeader>

          <CardContent>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduceMotion ? 0.01 : 0.18 }}
                className="grid gap-2"
              >
                {current.options.map((opt, i) => {
                  const checked = currentChosen === i;
                  const letter = LETTERS[i] ?? String(i + 1);
                  return (
                    <label
                      key={i}
                      className={
                        'flex cursor-pointer gap-3 rounded-2xl border px-4 py-3 text-sm transition ' +
                        (checked
                          ? 'border-accent/60 bg-gradient-to-br from-accent/15 to-accent-2/10 ring-1 ring-accent/30'
                          : 'border-line/70 bg-card/40 hover:bg-card/60 hover:border-line')
                      }
                    >
                      <input
                        type="radio"
                        name={current.id}
                        checked={checked}
                        onChange={() => dispatch({ type: 'ANSWER', questionId: current.id, chosenIndex: i })}
                        className="sr-only"
                        aria-label={`Selecionar alternativa ${letter}`}
                      />
                      <span className={
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-extrabold transition ' +
                        (checked ? 'border-accent bg-accent text-bg' : 'border-line/70 bg-bg/30 text-muted')
                      }>
                        {letter}
                      </span>
                      <span className="text-text/95">{opt}</span>
                    </label>
                  );
                })}

                <button
                  type="button"
                  onClick={() => dispatch({ type: 'ANSWER', questionId: current.id, chosenIndex: -1 })}
                  className="mt-1 text-left text-xs font-semibold text-muted underline-offset-4 hover:underline"
                >
                  Marcar como &quot;pular&quot; (atalho: S)
                </button>
              </motion.div>
            </AnimatePresence>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button onClick={() => dispatch({ type: 'NAV', dir: 'prev' })} disabled={state.cursor === 0}>
                  ← Anterior
                </Button>
                <Button onClick={() => dispatch({ type: 'NAV', dir: 'next' })} disabled={state.cursor >= state.questions.length - 1}>
                  Próxima →
                </Button>
              </div>
              <Button
                variant="primary"
                onClick={() => { if (unansweredCount > 0) dispatch({ type: 'OPEN_CONFIRM' }); else submit(); }}
                disabled={state.submitting || !hasAnyAnswer}
                title={!hasAnyAnswer ? 'Responda pelo menos uma pergunta' : undefined}
              >
                {state.submitting ? 'Enviando...' : 'Finalizar e corrigir'}
              </Button>
            </div>

            <div className="mt-4 rounded-2xl border border-line/70 bg-card/40 p-3 text-xs text-muted">
              Estratégia: responda com confiança e corrija no final. O aprendizado acontece na revisão.
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* ── Modal confirmação ── */}
      {state.step === 'quiz' && state.confirmFinish ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-bg/60 p-4 backdrop-blur">
          <div className="w-full max-w-lg">
            <Card>
              <CardHeader>
                <h3 className="text-xl font-extrabold">Revisar antes de enviar?</h3>
                <p className="mt-1 text-sm text-muted">
                  Você ainda tem <b className="text-text">{unansweredCount}</b> pergunta(s) sem resposta.
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  <div className="rounded-2xl border border-line/70 bg-card/40 p-3 text-sm text-muted">
                    Dica: revisar as não respondidas melhora sua nota e evita &quot;chutes&quot; invisíveis.
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="primary"
                      onClick={() => {
                        dispatch({ type: 'CLOSE_CONFIRM' });
                        if (firstUnansweredIndex >= 0) dispatch({ type: 'GOTO', index: firstUnansweredIndex });
                      }}
                    >
                      Revisar não respondidas
                    </Button>
                    <Button onClick={() => submit()} disabled={state.submitting || !hasAnyAnswer}>
                      Enviar assim mesmo
                    </Button>
                    <Button variant="ghost" onClick={() => dispatch({ type: 'CLOSE_CONFIRM' })}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}

      {/* ── Resultado ── */}
      {state.step === 'review' && state.result ? (
        <Card className="hover:-translate-y-0.5">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold">Resultado</h2>
                <p className="mt-1 text-sm text-muted">
                  Você acertou <b className="text-text">{state.result.score}</b> de <b className="text-text">{state.result.total}</b> questões.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => dispatch({ type: 'RESET' })} variant="primary">Novo quiz</Button>
                <Button
                  variant="ghost"
                  onClick={() => { dispatch({ type: 'SET_SETUP', patch: { mode: 'reviewWrong' } }); dispatch({ type: 'RESET' }); }}
                >
                  Revisar erradas
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {/* Gráfico + breakdown por tópico */}
            <div className="mb-6 grid gap-6 sm:grid-cols-[auto_1fr]">
              <QuizResultChart score={state.result.score} total={state.result.total} skipped={skippedCount} />
              <div className="grid content-center gap-3">
                {(() => {
                  const byTopic = new Map<string, { ok: number; total: number }>();
                  for (const d of state.result!.detailed) {
                    const cur = byTopic.get(d.topic) ?? { ok: 0, total: 0 };
                    cur.total++;
                    if (d.ok) cur.ok++;
                    byTopic.set(d.topic, cur);
                  }
                  return Array.from(byTopic.entries()).map(([topic, v]) => {
                    const p = Math.round((v.ok / Math.max(1, v.total)) * 100);
                    return (
                      <div key={topic} className="flex items-center gap-3">
                        <Badge className="w-28 shrink-0 justify-center truncate">{topic}</Badge>
                        <ScoreBar value={p} showLabel className="flex-1" />
                        <span className="w-14 shrink-0 text-right text-xs text-muted">{v.ok}/{v.total}</span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Lista de questões com gabarito visual */}
            <div className="grid gap-3">
              {state.questions.map((q, idx) => {
                const d = state.result?.detailed.find((x) => x.questionId === q.id);
                const ok = Boolean(d?.ok);
                return (
                  <details key={q.id} className="rounded-2xl border border-line/70 bg-card/40 p-4">
                    <summary className="cursor-pointer list-none">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge>{q.topic}</Badge>
                          <DifficultyBadge difficulty={q.difficulty} />
                          <span className="text-sm font-bold">{idx + 1}. {q.prompt}</span>
                        </div>
                        <span className={'text-sm font-extrabold ' + (ok ? 'text-good' : 'text-bad')}>
                          {ok ? '✅ Correto' : '❌ Incorreto'}
                        </span>
                      </div>
                    </summary>

                    {d ? (
                      <div className="mt-3 grid gap-2 text-sm">
                        <div className="grid gap-1.5">
                          {q.options.map((opt, i) => {
                            const isCorrect = i === d.correctIndex;
                            const isChosen = i === d.chosenIndex;
                            return (
                              <div
                                key={i}
                                className={
                                  'flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ' +
                                  (isCorrect ? 'border-good/40 bg-good/10 text-text'
                                    : isChosen && !isCorrect ? 'border-bad/40 bg-bad/10 text-text'
                                    : 'border-line/50 bg-bg/20 text-muted')
                                }
                              >
                                <span className={
                                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10px] font-extrabold ' +
                                  (isCorrect ? 'border-good bg-good text-bg'
                                    : isChosen && !isCorrect ? 'border-bad bg-bad text-bg'
                                    : 'border-line/60 bg-bg/30 text-muted')
                                }>
                                  {LETTERS[i] ?? i + 1}
                                </span>
                                <span>{opt}</span>
                                {isCorrect && <span className="ml-auto shrink-0 font-bold text-good">Correta</span>}
                                {isChosen && !isCorrect && <span className="ml-auto shrink-0 font-bold text-bad">Sua resposta</span>}
                              </div>
                            );
                          })}
                        </div>
                        <div className="rounded-2xl border border-accent/20 bg-accent/5 p-3 text-muted">
                          <b className="text-text">Explicação:</b> {d.explanation}
                        </div>
                      </div>
                    ) : null}
                  </details>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
