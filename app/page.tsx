import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

function pct(n: number, d: number) {
  return Math.round((n / Math.max(1, d)) * 100);
}

export default async function HomePage() {
  // Busca stats rápidas para exibir na home
  const [questionCount, attemptCount, recentAttempts] = await Promise.all([
    prisma.question.count(),
    prisma.attempt.count(),
    prisma.attempt.findMany({ orderBy: { createdAt: 'desc' }, take: 5 })
  ]);

  const recentPct = recentAttempts.length
    ? Math.round(recentAttempts.reduce((s, a) => s + pct(a.score, a.total), 0) / recentAttempts.length)
    : null;

  return (
    <div className="w-full">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-line/60 bg-card/20 p-6 lg:p-10">
        <div className="pointer-events-none absolute inset-0 opacity-70">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-accent-2/10 blur-3xl" />
        </div>

        <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">Curso interno</Badge>
              <Badge variant="outline">Didático</Badge>
              <Badge>Operação NOC</Badge>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-text md:text-5xl">
              Telecom Study
              <span className="text-muted"> — aprenda como a rede funciona de verdade</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
              Conteúdo estilo <b>apostila</b> (explica termos do zero), com exemplos operacionais, checklists e
              simulações do dia a dia do NOC. Estude por módulos e fixe com quizzes.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/study">
                <Button variant="primary">Começar pelo Conteúdo</Button>
              </Link>
              <Link href="/quiz">
                <Button variant="ghost">Ir direto ao Quiz</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="ghost">Ver Dashboard</Button>
              </Link>
            </div>

            {/* Stats rápidas */}
            <div className="mt-6 grid gap-2 sm:grid-cols-3">
              <div className="rounded-2xl border border-line/60 bg-bg/40 p-3">
                <div className="text-xs font-semibold text-muted">Questões disponíveis</div>
                <div className="mt-1 text-xl font-extrabold text-text">{questionCount}</div>
              </div>
              <div className="rounded-2xl border border-line/60 bg-bg/40 p-3">
                <div className="text-xs font-semibold text-muted">Tentativas realizadas</div>
                <div className="mt-1 text-xl font-extrabold text-text">{attemptCount}</div>
              </div>
              <div className="rounded-2xl border border-line/60 bg-bg/40 p-3">
                <div className="text-xs font-semibold text-muted">Acurácia recente</div>
                <div className={'mt-1 text-xl font-extrabold ' + (recentPct === null ? 'text-muted' : recentPct >= 70 ? 'text-good' : recentPct >= 50 ? 'text-warn' : 'text-bad')}>
                  {recentPct !== null ? `${recentPct}%` : '—'}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3">
            <Card className="hover:-translate-y-0.5">
              <CardHeader>
                <div className="text-sm font-extrabold text-text">Trilha sugerida (NOC Jr)</div>
                <div className="mt-1 text-xs text-muted">Para não se perder: do geral → específico</div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted">
                <div className="rounded-2xl border border-line/60 bg-card/20 p-3">
                  1) Backbone → 2) SFP/Óptica → 3) MPLS → 4) BGP → 5) SFTP
                </div>
                <div className="text-xs text-muted">
                  Dica: faça mini-quiz ao final de cada módulo e revise erradas em 48–72h.
                </div>
              </CardContent>
            </Card>

            <Card className="hover:-translate-y-0.5">
              <CardHeader>
                <div className="text-sm font-extrabold text-text">Tópicos disponíveis</div>
                <div className="mt-1 text-xs text-muted">13 categorias, do básico ao avançado</div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {['BGP', 'OSPF', 'MPLS', 'MPLS L3VPN', 'Backbone', 'TCP/IP', 'GPON', 'Switching', 'Security', 'SFP', 'SFTP', 'Troubleshooting', 'Integração'].map((t) => (
                    <Link key={t} href={`/quiz?topic=${encodeURIComponent(t)}&mode=practice`}>
                      <Badge variant="outline" className="cursor-pointer hover:bg-card/60 transition">{t}</Badge>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Seção de conteúdo */}
      <section className="mt-8 grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7 hover:-translate-y-0.5">
          <CardHeader>
            <div className="text-sm font-extrabold text-text">O que você vai dominar</div>
            <div className="mt-1 text-xs text-muted">Sem jargão solto: tudo é explicado antes</div>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2 text-sm text-muted">
            <div className="rounded-2xl border border-line/60 bg-card/20 p-3">Backbone • Core • Borda • POP</div>
            <div className="rounded-2xl border border-line/60 bg-card/20 p-3">MPLS: label, LDP, L3VPN (VRF/RD/RT)</div>
            <div className="rounded-2xl border border-line/60 bg-card/20 p-3">SFP/Óptica: TX/RX, LOS, CRC, orçamento</div>
            <div className="rounded-2xl border border-line/60 bg-card/20 p-3">BGP Internet: sessão, best-path, filtros, RPKI</div>
            <div className="rounded-2xl border border-line/60 bg-card/20 p-3">OSPF: estados, LSA, áreas, DR/BDR</div>
            <div className="rounded-2xl border border-line/60 bg-card/20 p-3">GPON: ODN, OLT, ONT, splitter, potência</div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 hover:-translate-y-0.5">
          <CardHeader>
            <div className="text-sm font-extrabold text-text">Comece agora</div>
            <div className="mt-1 text-xs text-muted">Seu próximo clique</div>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Link href="/study" className="block">
              <div className="flex items-center gap-3 rounded-2xl border border-line/60 bg-card/20 p-3 hover:bg-card/40 transition">
                <span className="text-xl">📖</span>
                <div>
                  <div className="text-sm font-bold text-text">Estudar conteúdo</div>
                  <div className="text-xs text-muted">Módulos com explicações detalhadas</div>
                </div>
              </div>
            </Link>
            <Link href="/quiz" className="block">
              <div className="flex items-center gap-3 rounded-2xl border border-line/60 bg-card/20 p-3 hover:bg-card/40 transition">
                <span className="text-xl">🎯</span>
                <div>
                  <div className="text-sm font-bold text-text">Fazer quiz</div>
                  <div className="text-xs text-muted">Prática, simulado ou revisão de erradas</div>
                </div>
              </div>
            </Link>
            <Link href="/dashboard" className="block">
              <div className="flex items-center gap-3 rounded-2xl border border-line/60 bg-card/20 p-3 hover:bg-card/40 transition">
                <span className="text-xl">📊</span>
                <div>
                  <div className="text-sm font-bold text-text">Ver progresso</div>
                  <div className="text-xs text-muted">Dashboard com gráficos e estatísticas</div>
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
