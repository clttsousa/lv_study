import { prisma } from '@/lib/db';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AccuracyCharts } from '@/components/charts/AccuracyCharts';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ScoreBar } from '@/components/quiz/ScoreBar';

export const dynamic = 'force-dynamic';

function pct(n: number, d: number) {
  return Math.round((n / Math.max(1, d)) * 100);
}

function formatDuration(ms: number) {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}

function getModeLabel(mode: string) {
  if (mode === 'exam') return 'Simulado';
  if (mode === 'reviewWrong') return 'Revisão';
  return 'Prática';
}

export default async function DashboardPage() {
  const attempts = await prisma.attempt.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });

  const attemptsLite = attempts.map((a) => ({
    createdAtMs: a.createdAt.getTime(),
    topic: a.topic ?? 'Geral',
    percent: pct(a.score, a.total)
  }));

  const byTopic = new Map<string, { correct: number; total: number; attempts: number }>();
  for (const a of attempts) {
    const t = a.topic ?? 'Geral';
    const cur = byTopic.get(t) ?? { correct: 0, total: 0, attempts: 0 };
    cur.correct += a.score;
    cur.total += a.total;
    cur.attempts++;
    byTopic.set(t, cur);
  }

  const stats = Array.from(byTopic.entries())
    .map(([topic, v]) => ({ topic, correct: v.correct, total: v.total, attempts: v.attempts, percent: pct(v.correct, v.total) }))
    .sort((a, b) => b.percent - a.percent);

  const last = attempts.slice(0, 8);

  // KPIs globais
  const totalAttempts = attempts.length;
  const totalQuestions = attempts.reduce((s, a) => s + a.total, 0);
  const totalCorrect = attempts.reduce((s, a) => s + a.score, 0);
  const globalPct = pct(totalCorrect, totalQuestions);
  const avgDuration = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + (a.durationMs ?? 0), 0) / attempts.length)
    : 0;

  // Melhor e pior tópico
  const bestTopic = stats[0];
  const worstTopic = [...stats].sort((a, b) => a.percent - b.percent)[0];

  return (
    <div className="grid gap-4">
      {/* Header */}
      <Card className="hover:-translate-y-0.5">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
              <p className="prose mt-2 text-muted">
                Acompanhe seu progresso por tópico e identifique onde revisar. Alterne: simulado → revisão de erradas.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>📈 Progresso</Badge>
              <Badge>🧭 Foco por tópico</Badge>
              <Link href="/quiz">
                <Button variant="primary">Novo Quiz</Button>
              </Link>
            </div>
          </div>
        </CardHeader>
      </Card>

      {!attempts.length ? (
        <Card>
          <CardContent className="p-6">
            <div className="rounded-2xl border border-line/70 bg-card/40 p-4 text-sm text-muted">
              Ainda não há tentativas. Faça um quiz em <Link href="/quiz" className="font-mono text-text underline">Quiz</Link>.
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Tentativas', value: String(totalAttempts), sub: 'total de quizzes', icon: '🎯' },
              { label: 'Acurácia global', value: `${globalPct}%`, sub: `${totalCorrect}/${totalQuestions} corretas`, icon: '✅' },
              { label: 'Tempo médio', value: formatDuration(avgDuration), sub: 'por quiz', icon: '⏱' },
              { label: 'Tópicos estudados', value: String(stats.length), sub: 'categorias distintas', icon: '📚' }
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl border border-line/70 bg-card/40 p-4">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{kpi.icon}</span>
                  <div className="text-xs font-semibold text-muted">{kpi.label}</div>
                </div>
                <div className="mt-2 text-2xl font-extrabold text-text">{kpi.value}</div>
                <div className="mt-1 text-xs text-muted">{kpi.sub}</div>
              </div>
            ))}
          </div>

          {/* Destaque: melhor e pior tópico */}
          {bestTopic && worstTopic && bestTopic.topic !== worstTopic.topic && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-good/30 bg-good/5 p-4">
                <div className="text-xs font-bold text-good">Melhor tópico</div>
                <div className="mt-1 text-lg font-extrabold text-text">{bestTopic.topic}</div>
                <div className="mt-1 text-sm text-muted">{bestTopic.percent}% de acerto ({bestTopic.correct}/{bestTopic.total})</div>
              </div>
              <div className="rounded-2xl border border-bad/30 bg-bad/5 p-4">
                <div className="text-xs font-bold text-bad">Tópico para revisar</div>
                <div className="mt-1 text-lg font-extrabold text-text">{worstTopic.topic}</div>
                <div className="mt-1 text-sm text-muted">{worstTopic.percent}% de acerto ({worstTopic.correct}/{worstTopic.total})</div>
              </div>
            </div>
          )}

          {/* Gráficos */}
          <Card className="hover:-translate-y-0.5">
            <CardHeader>
              <div className="text-sm font-extrabold text-text">Evolução e distribuição</div>
            </CardHeader>
            <CardContent>
              <AccuracyCharts attempts={attemptsLite} />
            </CardContent>
          </Card>

          {/* Acurácia por tópico + últimas tentativas */}
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-7">
              <Card className="hover:-translate-y-0.5">
                <CardHeader>
                  <div className="text-sm font-extrabold text-text">Acurácia por tópico</div>
                  <div className="mt-1 text-xs text-muted">Últimas 200 tentativas</div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    {stats.map((s) => (
                      <div key={s.topic} className="rounded-2xl border border-line/70 bg-card/40 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Badge>{s.topic}</Badge>
                            <span className="text-xs text-muted">{s.attempts} tentativa{s.attempts !== 1 ? 's' : ''}</span>
                          </div>
                          <span className="text-sm font-extrabold">{s.percent}%</span>
                        </div>
                        <ScoreBar value={s.percent} className="mt-2" />
                        <div className="mt-1 text-xs text-muted">{s.correct}/{s.total} corretas</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-5">
              <Card className="hover:-translate-y-0.5">
                <CardHeader>
                  <div className="text-sm font-extrabold text-text">Últimas tentativas</div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    {last.map((a) => {
                      const p = pct(a.score, a.total);
                      return (
                        <div key={a.id} className="rounded-2xl border border-line/70 bg-card/40 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-muted">{a.createdAt.toLocaleString('pt-BR')}</span>
                            <Badge variant="outline">{getModeLabel(a.mode)}</Badge>
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <Badge>{a.topic ?? 'Geral'}</Badge>
                            <span className={'text-sm font-extrabold ' + (p >= 70 ? 'text-good' : p >= 50 ? 'text-warn' : 'text-bad')}>
                              {p}%
                            </span>
                          </div>
                          <ScoreBar value={p} className="mt-2" />
                          <div className="mt-1 text-xs text-muted">
                            {a.score}/{a.total} corretas · {formatDuration(a.durationMs ?? 0)}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 rounded-2xl border border-line/70 bg-card/40 p-4 text-sm text-muted">
                    Sugestão: escolha o tópico com menor % e rode <b className="text-text">Revisar erradas</b> por 8–10 questões.
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
