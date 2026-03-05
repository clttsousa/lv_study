import { prisma } from '@/lib/db';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

function pct(n: number, d: number) {
  return Math.round((n / Math.max(1, d)) * 100);
}

function formatDuration(ms: number) {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${s % 60}s`;
}

function getModeLabel(mode: string) {
  if (mode === 'exam') return 'Simulado';
  if (mode === 'reviewWrong') return 'Revisão';
  return 'Prática';
}

function getModeColor(mode: string) {
  if (mode === 'exam') return 'bg-accent/15 text-accent border-accent/30';
  if (mode === 'reviewWrong') return 'bg-warn/15 text-warn border-warn/30';
  return 'bg-good/10 text-good border-good/30';
}

export default async function AttemptsPage() {
  const rows = await prisma.attempt.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });

  const totalAttempts = rows.length;
  const totalCorrect = rows.reduce((s, a) => s + a.score, 0);
  const totalQuestions = rows.reduce((s, a) => s + a.total, 0);
  const globalPct = pct(totalCorrect, totalQuestions);

  return (
    <div className="grid gap-4">
      <Card className="hover:-translate-y-0.5">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Resultados recentes</h1>
              <p className="prose mt-2 text-muted">
                Histórico das últimas 50 tentativas. Acompanhe sua evolução e identifique padrões.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/quiz">
                <Button variant="primary">Novo Quiz</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {!rows.length ? (
            <div className="rounded-2xl border border-line/70 bg-card/40 p-4 text-sm text-muted">
              Nenhuma tentativa ainda. Faça um quiz em <Link href="/quiz" className="font-mono text-text underline">/quiz</Link>.
            </div>
          ) : (
            <div className="grid gap-4">
              {/* Resumo rápido */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-line/70 bg-card/40 p-3">
                  <div className="text-xs text-muted">Tentativas</div>
                  <div className="mt-1 text-xl font-extrabold text-text">{totalAttempts}</div>
                </div>
                <div className="rounded-2xl border border-line/70 bg-card/40 p-3">
                  <div className="text-xs text-muted">Acurácia geral</div>
                  <div className={'mt-1 text-xl font-extrabold ' + (globalPct >= 70 ? 'text-good' : globalPct >= 50 ? 'text-warn' : 'text-bad')}>
                    {globalPct}%
                  </div>
                </div>
                <div className="rounded-2xl border border-line/70 bg-card/40 p-3">
                  <div className="text-xs text-muted">Questões respondidas</div>
                  <div className="mt-1 text-xl font-extrabold text-text">{totalQuestions}</div>
                </div>
              </div>

              {/* Tabela responsiva */}
              <div className="overflow-x-auto rounded-2xl border border-line/70">
                <table className="w-full border-collapse text-sm">
                  <thead className="bg-card/40">
                    <tr className="text-left text-xs font-bold text-muted">
                      {['Data', 'Modo', 'Tópico', 'Resultado', 'Tempo', 'ID'].map((h) => (
                        <th key={h} className="px-3 py-3 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((a) => {
                      const p = pct(a.score, a.total);
                      return (
                        <tr key={a.id} className="border-t border-line/60 hover:bg-card/20 transition">
                          <td className="px-3 py-3 text-xs text-muted whitespace-nowrap">
                            {a.createdAt.toLocaleString('pt-BR')}
                          </td>
                          <td className="px-3 py-3">
                            <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-bold ${getModeColor(a.mode)}`}>
                              {getModeLabel(a.mode)}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <Badge>{a.topic ?? 'Geral'}</Badge>
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2">
                              <span className={'text-sm font-extrabold ' + (p >= 70 ? 'text-good' : p >= 50 ? 'text-warn' : 'text-bad')}>
                                {p}%
                              </span>
                              <span className="text-xs text-muted">({a.score}/{a.total})</span>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-xs text-muted whitespace-nowrap">
                            {formatDuration(a.durationMs ?? 0)}
                          </td>
                          <td className="px-3 py-3">
                            <span className="rounded-lg border border-line/70 bg-card/40 px-2 py-1 font-mono text-xs text-text">
                              {a.id.slice(0, 8)}…
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
