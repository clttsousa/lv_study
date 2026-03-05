'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

import { STUDY_MODULES } from '@/data/study/modules';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tooltip } from '@/components/ui/tooltip';

function getHashId() {
  if (typeof window === 'undefined') return '';
  const h = window.location.hash?.replace('#', '') ?? '';
  return h.trim();
}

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

function readFocus(): boolean {
  try {
    return window.localStorage.getItem('telecom-study-focus') === '1';
  } catch {
    return false;
  }
}

function writeFocus(v: boolean) {
  try {
    window.localStorage.setItem('telecom-study-focus', v ? '1' : '0');
  } catch {}
}

type Cheat = { title: string; body: string };

const CHEATS: Record<string, Cheat[]> = {
  mpls: [
    {
      title: 'Glossário rápido',
      body: `Label = "ticket" numérico no pacote.
Push = coloca label, Swap = troca, Pop = remove.
VRF = tabela de rotas separada por cliente.
RD = diferencia prefixos iguais (ex.: 10.0.0.0/8 em clientes diferentes).
RT = controla quem importa/exporta rotas (erro campeão quando rota some).`
    },
    {
      title: 'Checklist NOC (L3VPN)',
      body: `1) Link CE está UP? VLAN/porta ok?
2) VRF existe e está associada à interface do cliente?
3) VRF tem rotas locais e rotas remotas esperadas?
4) Import/Export (RT) estão corretos?
5) MP-BGP/VPNv4 está recebendo/anunciando o prefixo?
6) No core: IGP estável? LDP/labels ok?
7) Teste: ping/traceroute dentro da VRF (se suportar).`
    },
    {
      title: 'Comandos úteis (genéricos)',
      body: `show mpls ldp neighbor
show mpls forwarding-table
show route vrf <vrf>
show bgp vpnv4 (ou equivalente)
show ip route <peer-loopback>`
    }
  ],
  backbone: [
    {
      title: 'Fluxo (macro)',
      body: `Impacto → Camada 1 (ótica/erros) → Camada 3 (reachability) → IGP → MPLS → BGP → Saturação`
    },
    {
      title: 'Pistas rápidas',
      body: `Muitos POPs/cidades: core ou borda.
Um POP: acesso/rota local.
Intermitência: camada 1/ótica/saturação.
Só alguns sites: MTU/MSS/PMTUD (muito comum).`
    },
    {
      title: 'Comandos úteis',
      body: `show interfaces counters
show log | last
ping/traceroute loopbacks
show ip route
show ospf neighbors (se houver)
show bgp summary (se borda)`
    }
  ],
  sfp: [
    {
      title: 'O que olhar',
      body: `RX muito baixo → perda.
RX no limite → flapa com variação/temperatura.
CRC subindo → sinal ruim (conector sujo, dobra, emenda).
LOS → sem luz suficiente chegando.`
    },
    {
      title: 'Checklist',
      body: `1) Porta up (admin/oper)?
2) DOM/DDM: TX/RX na faixa?
3) Contadores: CRC/erros subindo?
4) Trocar patch cord / limpar conectores
5) Se persistir: medir (OTDR) / acionar campo`
    },
    {
      title: 'Faixas (exemplo)',
      body: `Cada SFP tem especificação própria.
Regra prática: evite operar “no limite”.
Se RX está perto do mínimo, tende a instabilizar.`
    }
  ],
  bgp: [
    {
      title: 'Diagnóstico rápido',
      body: `Idle/Active → reachability/TCP 179/ACL.
Established sem rotas → filtro/policy.
Rota sai pelo upstream errado → LocalPref/route-map/community.`
    },
    {
      title: 'Comandos úteis',
      body: `show bgp summary
show bgp neighbor <peer>
show bgp ipv4 unicast <prefix>
show route-map / policy (vendor)`
    }
  ],
  sftp: [
    {
      title: 'Checklist',
      body: `1) Porta 22 liberada?
2) Usuário e autenticação (senha/chave) ok?
3) Permissões da pasta/arquivo ok?
4) Chroot/jail configurado?
5) Logs do SSH mostram o erro?`
    },
    {
      title: 'Exemplos',
      body: `sftp user@host
put arquivo.txt
get backup.cfg
exit`
    }
  ]
};

export default function StudyModulePage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const reduceMotion = useReducedMotion();
  const [done, setDone] = useState<string[]>([]);
  const [active, setActive] = useState<string>('');
  const [q, setQ] = useState<string>('');
  const [focus, setFocus] = useState<boolean>(false);

  const mod = useMemo(() => STUDY_MODULES.find((m) => m.slug === slug), [slug]);

  useEffect(() => {
    setDone(readDone());
    setFocus(readFocus());
  }, []);
  // Alura-like: aula por vez (menos cansaço visual)
  useEffect(() => {
    if (!mod) return;
    const initial = getHashId();
    setActive(mod.sections.some((s) => s.id === initial) ? initial : mod.sections[0]?.id ?? '');

    const onHash = () => {
      const id = getHashId();
      if (mod.sections.some((s) => s.id === id)) setActive(id);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [mod]);

  if (!mod) {
    return (
      <main className="w-full">
        <div className="rounded-3xl border border-line/70 bg-card/20 p-6">
          <div className="text-lg font-extrabold text-text">Módulo não encontrado</div>
          <div className="mt-2 text-sm text-muted">Volte para a lista de módulos.</div>
          <div className="mt-4">
            <Link href="/study">
              <Button variant="primary">Ir para Estudos</Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const doneSet = new Set(done);
  const completedCount = mod.sections.filter((s) => doneSet.has(`${mod.slug}:${s.id}`)).length;
  const pct = mod.sections.length ? Math.round((completedCount / mod.sections.length) * 100) : 0;

  const filteredSections = mod.sections.filter((s) => {
    if (!q.trim()) return true;
    const qq = q.trim().toLowerCase();
    return (s.title + ' ' + (s.summary ?? '')).toLowerCase().includes(qq);
  });

  const activeIdx = Math.max(0, mod.sections.findIndex((s) => s.id === active));
  const current = mod.sections[activeIdx] ?? mod.sections[0];
  const prev = activeIdx > 0 ? mod.sections[activeIdx - 1] : null;
  const next = activeIdx < mod.sections.length - 1 ? mod.sections[activeIdx + 1] : null;

  function toggleSection(id: string) {
    const key = `${mod!.slug}:${id}`;
    const next = new Set(readDone());
    if (next.has(key)) next.delete(key);
    else next.add(key);
    const arr = Array.from(next);
    writeDone(arr);
    setDone(arr);
  }

  function markAll() {
    const next = new Set(readDone());
    mod!.sections.forEach((s) => next.add(`${mod!.slug}:${s.id}`));
    const arr = Array.from(next);
    writeDone(arr);
    setDone(arr);
  }

  const cheats = CHEATS[mod.slug] ?? [];

  function toggleFocus() {
    setFocus((v) => {
      const next = !v;
      writeFocus(next);
      return next;
    });
  }

  return (
    <main id="main" className="w-full">
      {/* Header */}
      <header className={focus ? 'pb-3' : 'border-b border-line/40 pb-5'}>
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
          <Link className="hover:text-text" href="/study">
            Estudos
          </Link>
          <span aria-hidden>›</span>
          <span className="text-text">{mod.title}</span>
        </div>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className={focus ? 'text-xl font-extrabold tracking-tight text-text md:text-2xl' : 'text-2xl font-extrabold tracking-tight text-text md:text-3xl'}>
              {mod.title}
            </h1>
            {!focus ? <p className="mt-2 max-w-3xl text-sm leading-7 text-muted">{mod.subtitle}</p> : null}

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="outline">{mod.level}</Badge>
              <Badge variant="outline">{mod.estMinutes} min</Badge>
              <Badge>{pct}% concluído</Badge>
            </div>

            {!focus ? (
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-line/30">
                <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <Tooltip content={focus ? 'Volta para o modo normal com lista de aulas e dicas.' : 'Foco total: remove navegação lateral e aumenta largura de leitura.'}>
              <Button variant={focus ? 'primary' : 'ghost'} onClick={toggleFocus}>
                {focus ? 'Sair do modo foco' : 'Modo foco'}
              </Button>
            </Tooltip>
            {mod.topic ? (
              <Link href={`/quiz?topic=${encodeURIComponent(mod.topic)}&limit=20&mode=practice`}>
                <Tooltip content="Treine 20 questões do tópico para fixar (retrieval practice)." placement="bottom">
                  <Button variant="primary">Mini‑quiz</Button>
                </Tooltip>
              </Link>
            ) : null}
            <Link href="/study">
              <Tooltip content="Volta para a lista de módulos (trilha de estudos)." placement="bottom">
                <Button variant="ghost">Voltar aos módulos</Button>
              </Tooltip>
            </Link>
          </div>
        </div>

        {!focus && mod.heroImage ? (
          <div className="mt-6 overflow-hidden rounded-2xl border border-line/40 bg-card/15">
            <Image
              src={mod.heroImage.src}
              alt={mod.heroImage.alt}
              width={1200}
              height={750}
              className="h-auto w-full"
              priority
            />
          </div>
        ) : null}
      </header>

      {/* Body (Alura-like: aulas à esquerda, conteúdo à direita) */}
      <div className={focus ? 'mt-5' : 'mt-6 grid gap-6 lg:grid-cols-[300px_1fr]'}>
        {!focus ? <aside className="min-w-0">
          <div className="sticky top-24">
            <div className="rounded-2xl border border-line/40 bg-card/10 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold text-text">Aulas</div>
                  <div className="mt-0.5 text-xs text-muted">{completedCount}/{mod.sections.length} concluídas</div>
                </div>
                <Button variant="ghost" onClick={markAll}>
                  Concluir tudo
                </Button>
              </div>

              <div className="mt-3">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Buscar aula..."
                  className="w-full rounded-xl border border-line/40 bg-bg/30 px-3 py-2 text-sm text-text placeholder:text-muted focus:outline-none"
                />
              </div>

              <div className="mt-3 max-h-[62vh] overflow-auto pr-1">
                <div className="space-y-1">
                  {filteredSections.map((s) => {
                    const key = `${mod.slug}:${s.id}`;
                    const isDone = doneSet.has(key);
                    const isActive = active === s.id;
                    return (
                      <a
                        key={s.id}
                        href={`#${s.id}`}
                        onClick={() => setActive(s.id)}
                        className={[
                          'flex items-start gap-3 rounded-xl px-3 py-2 text-sm transition',
                          isActive ? 'bg-card/20 text-text' : 'text-muted hover:bg-card/15 hover:text-text'
                        ].join(' ')}
                      >
                        <span
                          className={[
                            'mt-1 h-2.5 w-2.5 flex-none rounded-full',
                            isDone ? 'bg-good' : isActive ? 'bg-accent' : 'bg-line'
                          ].join(' ')}
                          aria-hidden
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{s.title}</span>
                          {s.summary ? <span className="mt-0.5 block truncate text-xs text-muted">{s.summary}</span> : null}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>

              {cheats.length ? (
                <div className="mt-4 border-t border-line/30 pt-4">
                  <div className="text-sm font-extrabold text-text">Cheat‑sheet</div>
                  <div className="mt-2 space-y-2">
                    {cheats.map((c) => (
                      <details key={c.title} className="rounded-xl border border-line/30 bg-bg/20 p-3">
                        <summary className="cursor-pointer select-none text-xs font-extrabold text-text">{c.title}</summary>
                        <pre className="mt-2 whitespace-pre-wrap text-xs leading-5 text-muted">{c.body}</pre>
                      </details>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </aside> : null}

        <section className={focus ? 'mx-auto w-full max-w-[1100px]' : 'min-w-0'}>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className={
              focus
                ? 'rounded-2xl border border-line/30 bg-bg/10 p-6 md:p-8'
                : 'rounded-2xl border border-line/40 bg-card/10 p-6'
            }
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs text-muted">
                  Aula {activeIdx + 1} de {mod.sections.length}
                </div>
                <h2 className="mt-1 text-xl font-extrabold text-text">{current.title}</h2>
                {current.summary ? <div className="mt-1 text-sm text-muted">{current.summary}</div> : null}
              </div>

              <Button
                variant={doneSet.has(`${mod.slug}:${current.id}`) ? 'primary' : 'ghost'}
                onClick={() => toggleSection(current.id)}
              >
                {doneSet.has(`${mod.slug}:${current.id}`) ? 'Concluído ✓' : 'Marcar como concluído'}
              </Button>
            </div>

            <div id={current.id} className={focus ? 'study-prose mt-6 space-y-4' : 'study-prose mt-5 space-y-4'}>
              {current.render()}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line/30 pt-5">
              <div className="flex gap-2">
                {prev ? (
                  <a href={`#${prev.id}`} onClick={() => setActive(prev.id)}>
                    <Button variant="ghost">← Aula anterior</Button>
                  </a>
                ) : (
                  <Button variant="ghost" disabled>
                    ← Aula anterior
                  </Button>
                )}
                {next ? (
                  <a href={`#${next.id}`} onClick={() => setActive(next.id)}>
                    <Button variant="primary">Próxima aula →</Button>
                  </a>
                ) : (
                  <Button variant="primary" disabled>
                    Próxima aula →
                  </Button>
                )}
              </div>

              {mod.topic ? (
                <Link href={`/quiz?topic=${encodeURIComponent(mod.topic)}&limit=20&mode=practice`}>
                  <Button variant="ghost">Fazer mini‑quiz</Button>
                </Link>
              ) : null}
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
