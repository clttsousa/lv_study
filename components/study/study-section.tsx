'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

function readDone(): string[] {
  try {
    const raw = window.localStorage.getItem('telecom-study-done');
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeDone(ids: string[]) {
  try {
    window.localStorage.setItem('telecom-study-done', JSON.stringify(ids));
  } catch {}
}

export function StudySection({
  id,
  title,
  tag,
  summary,
  defaultOpen = false,
  children
}: {
  id: string;
  title: string;
  tag: string;
  summary: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(defaultOpen);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hash === `#${id}`) setOpen(true);
    setDone(readDone().includes(id));
  }, [id]);

  const doneLabel = useMemo(() => (done ? 'Concluído' : 'Marcar como concluído'), [done]);

  function toggle(next?: boolean) {
    const v = typeof next === 'boolean' ? next : !open;
    setOpen(v);
    try {
      if (v) window.localStorage.setItem('telecom-study-last', id);
    } catch {}
  }

  function toggleDone() {
    const next = !done;
    setDone(next);
    const ids = readDone();
    const out = next ? Array.from(new Set([...ids, id])) : ids.filter((x) => x !== id);
    writeDone(out);
  }

  return (
    <Card id={id} className="scroll-mt-24 transition hover:-translate-y-0.5 hover:border-accent/25">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold">
                <a href={`#${id}`} className="underline-offset-4 hover:underline">
                  {title}
                </a>
              </h2>
              <Badge>{tag}</Badge>
              {done ? <Badge className="border-good/40 bg-good/10 text-good">✓ Concluído</Badge> : null}
            </div>
            <p className="mt-1 text-sm text-muted">{summary}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Button variant="ghost" onClick={toggleDone} aria-pressed={done}>
              {doneLabel}
            </Button>
            <Button variant="ghost" onClick={() => toggle()} aria-expanded={open}>
              {open ? 'Recolher' : 'Expandir'}
            </Button>
          </div>
        </div>
      </CardHeader>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.22 }}
          >
            <CardContent>
              <div className="prose text-muted">{children}</div>
            </CardContent>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Card>
  );
}
