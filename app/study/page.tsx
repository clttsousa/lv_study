'use client';

import Link from 'next/link';
import { useMemo, useState, useEffect } from 'react';

import { STUDY_MODULES } from '@/data/study/modules';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

function readDone(): string[] {
  try {
    const raw = window.localStorage.getItem('telecom-study-done');
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function StudyIndexPage() {
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => setDone(readDone()), []);

  const modules = useMemo(() => STUDY_MODULES, []);

  const doneSet = new Set(done);
  const totalSections = modules.reduce((acc, m) => acc + m.sections.length, 0);
  const completedSections = modules.reduce(
    (acc, m) => acc + m.sections.filter((s) => doneSet.has(`${m.slug}:${s.id}`)).length,
    0
  );
  const pct = totalSections ? Math.round((completedSections / totalSections) * 100) : 0;

  return (
    <main className="w-full">
      <header className="border-b border-line/40 pb-5">
        <div className="text-xs font-semibold text-muted">Conteúdo</div>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-text md:text-3xl">
          Curso interno — módulos + checklists + simulações
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-muted">
          Módulos do básico ao avançado, com termos explicados e fluxo operacional (NOC). Estude, marque como concluído e fixe com mini‑quiz.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge>{pct}%</Badge>
          <Badge variant="outline">
            {completedSections}/{totalSections} seções
          </Badge>
          <Link href="/quiz">
            <Button variant="primary">Fazer um Quiz</Button>
          </Link>
          <Link href="/attempts">
            <Button variant="ghost">Ver Resultados</Button>
          </Link>
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-line/30">
          <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
        </div>
      </header>

      <section className="mt-6 grid gap-4 md:grid-cols-2">
        {modules.map((m) => {
          const total = m.sections.length;
          const doneCount = m.sections.filter((s) => doneSet.has(`${m.slug}:${s.id}`)).length;
          const mpct = total ? Math.round((doneCount / total) * 100) : 0;

          return (
            <Link key={m.slug} href={`/study/${m.slug}`} className="group">
              <div className="rounded-xl border border-line/40 bg-card/15 p-5 transition hover:bg-card/22">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-muted">{m.level}</div>
                    <div className="mt-1 truncate text-lg font-extrabold text-text">{m.title}</div>
                    <div className="mt-1 line-clamp-2 text-sm leading-6 text-muted">{m.subtitle}</div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant="outline">{m.estMinutes} min</Badge>
                    <Badge>{mpct}%</Badge>
                  </div>
                </div>

                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-line/30">
                  <div className="h-full bg-accent" style={{ width: `${mpct}%` }} />
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                  <span>{doneCount}/{total} seções</span>
                  {m.topic ? <span>• mini‑quiz disponível</span> : null}
                </div>
              </div>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
