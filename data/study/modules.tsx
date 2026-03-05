'use client';
import React from 'react';

import Link from 'next/link';
import { Callout, TerminalBlock } from '@/components/study/blocks';
import { Button } from '@/components/ui/button';
import { InteractiveTopologyRingMesh } from '@/components/study/interactive/InteractiveTopologyRingMesh';
import { InteractiveMplsLabelPath } from '@/components/study/interactive/InteractiveMplsLabelPath';
import { InteractiveSfpDom } from '@/components/study/interactive/InteractiveSfpDom';
import { InteractiveBgpBestPath } from '@/components/study/interactive/InteractiveBgpBestPath';
import { InteractiveSftpHandshake } from '@/components/study/interactive/InteractiveSftpHandshake';
import { ScenarioSim, type ScenarioNode } from '@/components/study/interactive/ScenarioSim';

export type StudySection = {
  id: string;
  title: string;
  summary?: string;
  render: () => React.ReactElement;
};

export type StudyModule = {
  slug: string;
  topic?: string;
  title: string;
  subtitle: string;
  level: 'Básico' | 'Intermediário' | 'Avançado' | 'Misto';
  estMinutes: number;
  heroImage?: { src: string; alt: string };
  sections: StudySection[];
};

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-sm leading-7 text-muted">{children}</p>;
}

function A({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="underline underline-offset-4 text-text hover:opacity-80"
    >
      {children}
    </a>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="text-base font-extrabold text-text">{children}</h3>;
}
function UL({
  children,
  items
}: {
  children?: React.ReactNode;
  items?: Array<React.ReactNode | string>;
}) {
  const content =
    items && items.length
      ? items.map((it, idx) => <li key={idx}>{it}</li>)
      : children;
  return <ul className="ml-6 list-disc space-y-2 text-sm text-muted">{content}</ul>;
}

function Steps({
  children,
  steps
}: {
  children?: React.ReactNode;
  steps?: Array<{ title: string; body: React.ReactNode }>;
}) {
  const content =
    steps && steps.length
      ? steps.map((s, idx) => (
          <li key={idx}>
            <div className="font-semibold text-text">{s.title}</div>
            <div className="mt-1">{s.body}</div>
          </li>
        ))
      : children;
  return <ol className="ml-6 list-decimal space-y-3 text-sm text-muted">{content}</ol>;
}
function CtaRow({ topic, label = 'Mini-quiz (20)' }: { topic?: string; label?: string }) {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {topic ? (
        <>
          <Link href={`/quiz?topic=${encodeURIComponent(topic)}&limit=20&mode=practice`}>
            <Button variant="primary">{label}</Button>
          </Link>
          <Link href={`/quiz?topic=${encodeURIComponent(topic)}&limit=30&mode=exam`}>
            <Button variant="ghost">Simulado (30)</Button>
          </Link>
        </>
      ) : (
        <Link href="/quiz">
          <Button variant="primary">Ir para o Quiz</Button>
        </Link>
      )}
    </div>
  );
}

export const STUDY_MODULES: StudyModule[] = [
  // ============================
  // BACKBONE
  // ============================
    {
    slug: 'backbone',
    title: 'Backbone (do básico ao avançado)',
    subtitle:
      'Entenda o core de um provedor: arquitetura, camada física, roteamento, capacidade e playbooks de NOC (sem pular etapas)',
    level: 'Misto',
    estMinutes: 180,
    heroImage: { src: '/study/hero-backbone.svg', alt: 'Backbone: core, borda e POPs' },
    sections: [
      {
        id: 'como-estudar',
        title: '1) Como estudar (do zero ao avançado)',
        summary: 'Uma trilha clara para aprender sem travar nos termos técnicos.',
        render: () => (
          <div className="space-y-4">
            <P>
              Este módulo foi feito para alguém que vai do <strong className="text-text">zero</strong> até uma visão
              <strong className="text-text"> avançada</strong> de backbone — com explicação de termos, exemplos e
              troubleshooting.
            </P>

            <Callout title="Trilha (use como checklist)" tone="success">
              <div className="space-y-2">
                <UL>
                  <li>
                    <strong className="text-text">Fundamentos</strong>: o que é backbone, camadas (acesso/metro/core/borda),
                    latência/perda/jitter.
                  </li>
                  <li>
                    <strong className="text-text">Estrutura</strong>: POP, topologias (anel/malha), redundância real (rota
                    física), equipamentos e enlaces.
                  </li>
                  <li>
                    <strong className="text-text">Operação</strong>: IGP, convergência, (MPLS no core), borda/BGP, MTU,
                    capacidade e QoS.
                  </li>
                  <li>
                    <strong className="text-text">NOC</strong>: observabilidade, sintomas → causa provável, playbooks e
                    simulações.
                  </li>
                </UL>
              </div>
            </Callout>

            <P>
              Dica: quando você encontrar uma palavra “difícil”, procure no <strong className="text-text">glossário</strong>{' '}
              deste módulo e volte. A ideia aqui é não deixar ninguém “no escuro”.
            </P>

            <CtaRow />
          </div>
        )
      },

      {
        id: 'definicao',
        title: '2) O que é backbone (explicado como para quem nunca viu)',
        summary: 'Backbone é a “rodovia” que liga POPs, DCs e borda com capacidade e resiliência.',
        render: () => (
          <div className="space-y-4">
            <P>
              <strong className="text-text">Backbone</strong> é a parte central (o “meio”) da rede de um provedor. Ele
              conecta cidades e pontos estratégicos (POPs, datacenters e borda de Internet) e carrega o tráfego de muitos
              clientes ao mesmo tempo.
            </P>

            <TerminalBlock title="Modelo mental (camadas da rede)">
              {`Cliente → Acesso (última milha) → Agregação/Metro → Backbone/Core → Borda (Internet/IX/Upstream)`}
            </TerminalBlock>

            <Callout title="Redundância x Resiliência (muito importante)" tone="warn">
              <div className="space-y-2">
                <P>
                  <strong className="text-text">Redundância</strong> é ter 2 caminhos. <strong className="text-text">Resiliência</strong> é
                  conseguir trocar de caminho rápido e de forma previsível quando algo falha.
                </P>
                <P>
                  Exemplo de redundância “falsa”: 2 links saindo do POP, mas ambos passam no <strong className="text-text">mesmo poste</strong>
                  (mesma rota física). Um acidente derruba o poste e você perde os dois.
                </P>
              </div>
            </Callout>

            <H3>Por que backbone existe?</H3>
            <UL>
              <li>
                <strong className="text-text">Capacidade</strong>: transportar muitos Gbps entre cidades/POPs.
              </li>
              <li>
                <strong className="text-text">Baixa latência</strong>: caminhos eficientes para serviços sensíveis.
              </li>
              <li>
                <strong className="text-text">Confiabilidade</strong>: múltiplas rotas e convergência rápida.
              </li>
              <li>
                <strong className="text-text">Operação</strong>: permitir monitoramento e troubleshooting de forma previsível.
              </li>
            </UL>
          </div>
        )
      },

      {
        id: 'glossario',
        title: '3) Glossário essencial (com exemplos)',
        summary: 'POP, core, borda, IGP, BGP, MPLS/label, latência/jitter/perda, CRC, convergência.',
        render: () => (
          <div className="space-y-4">
            <H3>Termos que você vai ver o tempo todo</H3>
            <UL>
              <li>
                <strong className="text-text">POP</strong>: ponto de presença (um site/cidade com rack, energia, roteadores e enlaces).
              </li>
              <li>
                <strong className="text-text">Core</strong>: núcleo que transporta tráfego entre POPs (foco em estabilidade e escala).
              </li>
              <li>
                <strong className="text-text">Borda (Edge/Border)</strong>: onde sua rede conversa com outras redes (Internet/IX/upstream/cliente B2B).
              </li>
              <li>
                <strong className="text-text">IGP</strong>: roteamento interno do provedor (ex.: OSPF/IS-IS). Serve para achar caminhos internos.
              </li>
              <li>
                <strong className="text-text">BGP</strong>: roteamento entre redes/AS (Internet, IX, upstream, etc.). Normalmente fica na borda.
              </li>
              <li>
                <strong className="text-text">MPLS / Label</strong>: “etiquetas” para transportar serviços (VPNs, etc.) pelo core sem misturar tráfego.
              </li>
              <li>
                <strong className="text-text">Latência</strong>: tempo de ida/volta (ms). <strong className="text-text">Jitter</strong>: variação da latência.
                <strong className="text-text"> Perda</strong>: pacotes perdidos (%).
              </li>
              <li>
                <strong className="text-text">CRC / input errors</strong>: erros na interface; muitas vezes indicam problema físico/ótica.
              </li>
              <li>
                <strong className="text-text">Convergência</strong>: tempo para a rede “se reorganizar” após uma falha (trocar para caminho alternativo).
              </li>
            </UL>

            <Callout title="Dica didática" tone="info">
              Se você entendeu POP, core, borda e as métricas (latência/perda/jitter), você já entende 60% do “mapa mental”
              de backbone. O resto é “como isso opera na prática”.
            </Callout>
          </div>
        )
      },

      {
        id: 'topologias',
        title: '4) Topologias de backbone (anel, malha e o que muda na prática)',
        summary: 'Como desenhar para não cair e para crescer sem gargalo.',
        render: () => (
          <div className="space-y-4">
            <P>
              Backbone quase nunca é “uma linha reta”. Você desenha para sobreviver a falhas e para crescer de forma previsível.
            </P>

            <InteractiveTopologyRingMesh />

            <H3>Anel (Ring)</H3>
            <UL>
              <li>
                <strong className="text-text">Vantagem</strong>: simples e resiliente a uma falha.
              </li>
              <li>
                <strong className="text-text">Risco</strong>: uma segunda falha pode isolar parte do anel; e se dimensionar errado vira gargalo.
              </li>
            </UL>

            <H3>Malha parcial (Partial Mesh)</H3>
            <UL>
              <li>
                <strong className="text-text">Vantagem</strong>: mais caminhos, melhor para capacidade e manobras.
              </li>
              <li>
                <strong className="text-text">Custo</strong>: mais enlaces/equipamentos, mais planejamento.
              </li>
            </UL>

            <Callout title="Regra de ouro (projetos reais)" tone="warn">
              O que derruba backbone de verdade é “rota física comum”. Se possível, desenhe enlaces críticos com{' '}
              <strong className="text-text">rotas físicas diferentes</strong> (dutos/postes/rodovias/operadoras diferentes).
            </Callout>
          </div>
        )
      },

      {
        id: 'camada-fisica',
        title: '5) Camada física (onde a maioria dos problemas começa)',
        summary: 'Fibra, SFP/transceiver, DWDM/OTN e os sintomas que o NOC enxerga.',
        render: () => (
          <div className="space-y-4">
            <P>
              Muitos incidentes “parecem roteamento”, mas são físicos: fibra, conector, SFP, canal DWDM, potência fora do alvo,
              microdobras, emenda ruim. O segredo é reconhecer sintomas cedo.
            </P>

            <H3>Fibra (o básico que você precisa saber)</H3>
            <UL>
              <li>
                <strong className="text-text">Rompimento</strong>: link cai (LOS), impacto geralmente grande (múltiplos POPs).
              </li>
              <li>
                <strong className="text-text">Atenuação alta</strong>: link pode ficar “UP” mas com erros/perda/jitter.
              </li>
              <li>
                <strong className="text-text">Intermitência</strong>: sobe/desce ou degrada em horários aleatórios (vibração/temperatura/caixa mal fechada).
              </li>
              <li>
                <strong className="text-text">Conector sujo</strong>: causa clássica de instabilidade e CRC.
              </li>
            </UL>

            <H3>SFP / Transceiver (pequeno, mas derruba)</H3>
            <UL>
              <li>SFP errado (padrão/alcance) → potência insuficiente, instabilidade.</li>
              <li>SFP “degradando” → CRC sobe, flap misterioso, depois morre.</li>
              <li>Temperatura alta → comportamento instável.</li>
            </UL>

            <H3>DWDM/OTN (quando existe transporte óptico)</H3>
            <P>
              DWDM permite vários canais (“lambdas”) na mesma fibra. Você pode ter a fibra OK e um canal específico ruim.
              Em backbone, isso é muito comum.
            </P>

            <Callout title="Sintomas → hipótese (atalhos do NOC)" tone="info">
              <UL>
                <li>
                  <strong className="text-text">Interface DOWN (LOS)</strong> → rompimento, SFP morto, falha física direta.
                </li>
                <li>
                  <strong className="text-text">Interface UP + CRC/input errors subindo</strong> → sinal/ótica ruim (fibra/sfp/conector/dwdm).
                </li>
                <li>
                  <strong className="text-text">Perda/jitter intermitentes</strong> → físico instável OU fila/queue estourando (microburst).
                </li>
              </UL>
            </Callout>

            <TerminalBlock title="Checklist rápido (camada física)">
              {`1) Link está UP/DOWN?
2) RX/TX power (se disponível)?
3) CRC / input errors / FCS?
4) Flaps em log?
5) Alarmes no DWDM/OTN (se houver)?
6) Troca de patch / limpeza / troca de SFP (se necessário)?`}
            </TerminalBlock>
          </div>
        )
      },

      {
        id: 'l3-igp-convergencia',
        title: '6) Camada lógica: L3 backbone, IGP e convergência (do zero)',
        summary: 'Por que backbone tende a ser L3, o que é loopback e como a rede reconverge.',
        render: () => (
          <div className="space-y-4">
            <P>
              Backbone profissional costuma ser <strong className="text-text">L3</strong> no core para reduzir riscos de loop e facilitar escala.
              O roteamento interno (IGP) é o “GPS” do provedor.
            </P>

            <H3>O que o IGP faz?</H3>
            <UL>
              <li>Descobre vizinhos e compartilha rotas internas.</li>
              <li>Calcula melhor caminho (métrica/custo).</li>
              <li>Quando algo falha, recalcula e reconverge.</li>
            </UL>

            <H3>Loopback (por que todo mundo usa)</H3>
            <P>
              Loopback é um IP “lógico” que fica UP enquanto o roteador estiver vivo. Ele dá estabilidade para formar sessões
              (ex.: BGP/LDP) e facilita troubleshooting (você testa “o roteador”, não “uma interface”).
            </P>

            <Callout title="Convergência (tradução simples)" tone="success">
              Convergência é o tempo entre <strong className="text-text">uma falha acontecer</strong> e a rede{' '}
              <strong className="text-text">voltar a encaminhar</strong> pelo caminho alternativo.
            </Callout>

            <TerminalBlock title="Teste simples para NOC (sem depender de vendor)">
              {`ping <loopback-core>
traceroute <destino>
comparar: caminho normal vs caminho alternativo (latência muda?)`}
            </TerminalBlock>
          </div>
        )
      },

      {
        id: 'mpls-no-core',
        title: '7) MPLS no backbone (conceito, sem susto)',
        summary: 'O que é label, por que existe e como isso ajuda serviços (VPN/VRF).',
        render: () => (
          <div className="space-y-4">
            <P>
              Em muitos provedores, o core roda <strong className="text-text">MPLS</strong> para transportar serviços (ex.: VPNs) com isolamento.
              Você não precisa “decorar” tudo agora — precisa entender o <strong className="text-text">porquê</strong>.
            </P>

            <H3>O que é label (explicação didática)</H3>
            <P>
              Pense no label como uma “etiqueta” que o core usa para encaminhar pacotes. Em vez de cada salto olhar IP e políticas
              de serviço, o core faz <strong className="text-text">troca de etiquetas</strong> até chegar ao destino.
            </P>

            <TerminalBlock title="Fluxo simplificado (entrada → core → saída)">
              {`Entrada (PE) "cola" label → Core (P) troca label → Saída (PE) remove label`}
            </TerminalBlock>

            <InteractiveMplsLabelPath />

            <Callout title="MTU (alerta real de operação)" tone="warn">
              MPLS adiciona overhead. Se o projeto não ajusta MTU/MSS corretamente, aparecem bugs “fantasmas”: app abre mas trava,
              VPN fica instável, transferência grande falha.
            </Callout>

            <P>
              Quando entrarmos no tópico <strong className="text-text">MPLS</strong> em detalhe, vamos desenhar VRF, LDP/labels, e um playbook
              de troubleshooting específico.
            </P>
          </div>
        )
      },

      {
        id: 'borda-bgp',
        title: '8) Borda/Internet (como isso se conecta ao backbone)',
        summary: 'Quando “a internet cai” e o core está ok: onde olhar e por quê.',
        render: () => (
          <div className="space-y-4">
            <P>
              A borda é onde sua rede conversa com outras redes (upstreams, IX, CDNs). Quase sempre isso acontece via{' '}
              <strong className="text-text">BGP</strong>. Um incidente pode parecer backbone, mas ser “só” borda/política.
            </P>

            <H3>Diferença prática (para o NOC)</H3>
            <UL>
              <li>
                <strong className="text-text">Core com problema</strong>: pings entre loopbacks internos falham, múltiplos POPs isolados.
              </li>
              <li>
                <strong className="text-text">Borda com problema</strong>: rede interna ok, mas tráfego para Internet some (default/rotas externas).
              </li>
            </UL>

            <TerminalBlock title="Perguntas rápidas (NOC)">
              {`1) Rede interna funciona? (loopbacks/serviços internos)
2) Sessões de upstream/IX estão UP?
3) Default/rotas externas estão presentes?
4) Houve mudança recente de policy/filtro?`}
            </TerminalBlock>

            <Callout title="Erros comuns" tone="warn">
              Filtro errado, community mal aplicada, rota default sumindo, anúncio indevido (route leak), ou “preferência” trocada sem querer.
            </Callout>
          </div>
        )
      },

      {
        id: 'capacidade-qos',
        title: '9) Capacidade e QoS (parte avançada que evita colapso)',
        summary: 'Saturação, fila, drops, microburst, 95th e quando QoS ajuda.',
        render: () => (
          <div className="space-y-4">
            <P>
              Backbone cai “de forma silenciosa” quando satura: o link fica UP, mas o serviço degrada. O usuário chama de “lento”,
              “travando”, “picotando”.
            </P>

            <H3>Congestionamento (tradução simples)</H3>
            <UL>
              <li>Tráfego maior que a capacidade → fila (queue).</li>
              <li>Fila cheia → descarta pacotes (drops).</li>
              <li>Drops → TCP despenca, voz/vídeo piora, VPN instável.</li>
            </UL>

            <H3>Microburst (vilão invisível)</H3>
            <P>
              Microburst é um pico curtíssimo (ms) que estoura buffers. A média em 5 minutos pode mostrar 60%, mas o link ainda assim
              droppa em rajadas.
            </P>

            <Callout title="Quando QoS faz sentido" tone="info">
              Em serviços críticos (voz, controle/roteamento, clientes premium) e quando você tem congestionamento real. QoS mal feito piora:
              “priorizar tudo” vira “não priorizar nada”.
            </Callout>

            <TerminalBlock title="Checklist de capacidade (operacional)">
              {`1) Uso em pico (não só média)
2) Drops/queues (output drops, queue drops)
3) Perda/jitter em sondas
4) Crescimento por semana/mês (planejamento)
5) Gatilho de upgrade (ex.: >70% em pico recorrente)`}
            </TerminalBlock>
          </div>
        )
      },

      {
        id: 'observabilidade',
        title: '10) Observabilidade (o que monitorar para não operar no “achismo”)',
        summary: 'KPIs, alarmes, baseline e sinais de camada 1 vs saturação.',
        render: () => (
          <div className="space-y-4">
            <H3>O mínimo profissional para backbone</H3>
            <UL>
              <li>
                <strong className="text-text">Links</strong>: utilização (in/out), drops/queues, CRC/input errors, flaps, RX/TX power (se houver).
              </li>
              <li>
                <strong className="text-text">Roteamento</strong>: adjacências IGP, sessões BGP (up/down), estado de serviços (se MPLS/VRF).
              </li>
              <li>
                <strong className="text-text">Sondas</strong>: latência/perda/jitter entre POPs e para destinos externos críticos.
              </li>
            </UL>

            <H3>Baseline (por que importa)</H3>
            <P>
              Baseline é “como normalmente é”. Sem baseline, tudo parece emergência. Com baseline, você percebe{' '}
              <strong className="text-text">anomalias</strong> (latência subiu, perda apareceu, CRC começou, pico mudou).
            </P>

            <Callout title="Heurística rápida" tone="success">
              <UL>
                <li>CRC subindo → comece pelo físico/ótica.</li>
                <li>Drops em pico + CRC ok → comece por capacidade/filas.</li>
                <li>Latência subiu muito sem perda → rota alternou (convergência).</li>
              </UL>
            </Callout>
          </div>
        )
      },

      {
        id: 'playbook',
        title: '11) Playbook de troubleshooting (sem chute)',
        summary: 'Fluxo de atendimento, sintomas → hipótese e validação.',
        render: () => (
          <div className="space-y-4">
            <P>
              O objetivo do playbook é reduzir tempo de diagnóstico e evitar mudanças erradas. Sempre siga a ordem: impacto → físico → L3 → roteamento → capacidade → policy.
            </P>

            <TerminalBlock title="Fluxo recomendado">
              {`1) Impacto: quais POPs/serviços? desde quando? total ou parcial?
2) Camada 1: interface UP/DOWN, RX/TX, CRC, flaps, DWDM/OTN
3) Camada 3: ping/traceroute entre loopbacks (core/borda)
4) Roteamento: IGP vizinhos estáveis? rotas internas mudaram?
5) Serviços: MPLS/VRF (se existir)
6) Borda: BGP/upstream/IX, default/rotas externas, policy
7) Capacidade: uso alto? drops/queues? microburst?
8) Conclusão: causa provável + evidências + próximos passos`}
            </TerminalBlock>

            <Callout title="Tabela rápida: sintoma → causa provável" tone="info">
              <UL>
                <li>
                  <strong className="text-text">Interface DOWN (LOS)</strong> → rompimento, SFP, falha física direta.
                </li>
                <li>
                  <strong className="text-text">Interface UP + CRC alto</strong> → óptica/fibra/conector/SFP/DWDM degradado.
                </li>
                <li>
                  <strong className="text-text">Perda em horário de pico</strong> → saturação/filas/drops.
                </li>
                <li>
                  <strong className="text-text">Latência mudou “de repente”</strong> → reconvergência/rota alternativa.
                </li>
                <li>
                  <strong className="text-text">Internet caiu, interno OK</strong> → borda/BGP/policy/default.
                </li>
              </UL>
            </Callout>
          </div>
        )
      },

      {
        id: 'simulacoes',
        title: '12) Simulações NOC (casos reais, passo a passo)',
        summary: 'Treine atendimento: perguntas certas, evidências e conclusão.',
        render: () => (
          <div className="space-y-4">
            {(() => {
              const nodes: ScenarioNode[] = [
                {
                  id: 'start',
                  title: 'Incidente simulado 01',
                  context:
                    'Chamados chegam: “POPs B, C e D sem Internet”. POP A está OK. Você está no NOC e precisa decidir o primeiro passo com evidência.',
                  question: 'Qual é a PRIMEIRA verificação mais eficiente para separar “core/backbone” de “borda/Internet”?',
                  choices: [
                    {
                      id: 'a',
                      label: 'Testar loopbacks internos (core) a partir dos POPs afetados',
                      correct: true,
                      feedback:
                        '✅ Correto. Testar loopbacks internos separa rapidamente: se loopbacks falham → problema no transporte/core; se loopbacks OK → a falha está mais provável na borda (BGP/default/policy).',
                      next: 'loopbacks'
                    },
                    {
                      id: 'b',
                      label: 'Reiniciar a sessão BGP do upstream',
                      feedback:
                        '❌ Ruim como primeiro passo. Você ainda não sabe se o problema é core. Reiniciar BGP pode piorar (flap, reconvergência) e não gera evidência.',
                      next: 'loopbacks'
                    },
                    {
                      id: 'c',
                      label: 'Trocar SFP do link principal do POP B',
                      feedback:
                        '⚠️ Pode ser, mas é “tiro no escuro”. Primeiro você precisa identificar o ponto comum (core) e checar sinais (LOS/CRC/alarme).',
                      next: 'loopbacks'
                    },
                    {
                      id: 'd',
                      label: 'Concluir que é ataque DDoS e acionar mitigação',
                      feedback:
                        '❌ Prematuro. DDoS é possível, mas você precisa de sintomas (picos, saturação, alarms). O básico é separar core vs borda.',
                      next: 'loopbacks'
                    }
                  ]
                },
                {
                  id: 'loopbacks',
                  title: 'Resultado do teste',
                  context:
                    'Você testa e descobre: loopbacks do core respondem normalmente a partir dos POPs B/C/D. Porém, destinos externos (ex.: 1.1.1.1) não respondem.',
                  question: 'Qual hipótese fica MAIS forte agora?',
                  choices: [
                    {
                      id: 'a',
                      label: 'Problema na borda/Internet (BGP, default, policy, upstream/IX)',
                      correct: true,
                      feedback:
                        '✅ Correto. Core ok + Internet fora aponta para borda (sessões BGP, default route, filtros, communities, route-leak, etc.). Próximo: checar BGP summary e rotas externas.',
                      next: 'fim'
                    },
                    {
                      id: 'b',
                      label: 'Rompimento de fibra no backbone',
                      feedback:
                        '❌ Menos provável. Se fosse rompimento no caminho comum, loopbacks internos tenderiam a falhar/oscilar e você veria sinais de camada 1.',
                      next: 'fim'
                    }
                  ]
                },
                {
                  id: 'fim',
                  title: 'Fechamento',
                  context:
                    'Você já separou core vs borda e tem uma direção clara para atuar com evidência.',
                  question: 'Qual é a MELHOR próxima ação (sem “achismo”)?',
                  choices: [
                    {
                      id: 'a',
                      label: 'Ver BGP summary (upstreams/IX) + presença de default/rotas externas + mudanças recentes',
                      correct: true,
                      feedback:
                        '✅ Perfeito. Isso gera evidência rápida e orienta escalonamento (upstream/IX/policy) sem causar impacto desnecessário.',
                    },
                    {
                      id: 'b',
                      label: 'Aplicar QoS no core para “estabilizar”',
                      feedback:
                        '❌ Não é QoS. O core está respondendo bem; o problema é Internet/borda. QoS aqui só cria risco operacional.',
                    }
                  ]
                }
              ];

              return <ScenarioSim title="Incidente simulado (decisão)" nodes={nodes} startId="start" />;
            })()}

            <H3>Cenário A: “Várias cidades sem internet”</H3>
            <Steps>
              <li>Confirme escopo: é só Internet ou serviços internos também?</li>
              <li>Teste loopbacks: POPs afetados pingam o core?</li>
              <li>Se core falha: procure o enlace comum (rota física), cheque camada 1/ótica/CRC.</li>
              <li>Se core ok: vá para borda (BGP/upstream), default e policy.</li>
              <li>Documente: impacto, horário, hipótese, evidências, ação e próximos passos.</li>
            </Steps>

            <H3>Cenário B: “Tudo UP, mas cliente reclama de travar”</H3>
            <Steps>
              <li>Veja latência/perda/jitter em sonda (se houver).</li>
              <li>Cheque drops/queues nas interfaces de backbone.</li>
              <li>Cheque CRC (se CRC alto, volte para camada física).</li>
              <li>Verifique pico e microburst (média engana).</li>
            </Steps>

            <H3>Cenário C: “Mudou a rota e a latência subiu”</H3>
            <Steps>
              <li>Compare traceroute antes/depois (ou POPs similares).</li>
              <li>Investigue eventos de IGP (vizinho caiu? flap?).</li>
              <li>Cheque se o caminho alternativo está saturado.</li>
              <li>Planeje correção: restaure enlace/ajuste capacidade/eng. de tráfego.</li>
            </Steps>

            <TerminalBlock title="Comandos úteis (genéricos)">
              {`show interfaces counters
show log | last
ping <loopback>
traceroute <dest>
show bgp summary (borda)
show ospf/isis neighbors (core)`}
            </TerminalBlock>

            <CtaRow />
          </div>
        )
      },

      {
        id: 'exercicios',
        title: '13) Exercícios (básico → avançado) + checklist final',
        summary: 'Fixe a teoria e pratique o raciocínio de NOC.',
        render: () => (
          <div className="space-y-4">
            <H3>Básico</H3>
            <Steps>
              <li>Explique a diferença entre acesso, agregação/metro, backbone/core e borda.</li>
              <li>O que é POP? Dê um exemplo de “impacto por POP”.</li>
            </Steps>

            <H3>Intermediário</H3>
            <Steps>
              <li>Liste 3 sintomas típicos de problema físico/ótica.</li>
              <li>Por que loopback é usado para identificar roteadores e formar sessões?</li>
            </Steps>

            <H3>Avançado</H3>
            <Steps>
              <li>
                Um link está UP, mas CRC sobe e há perda intermitente. Escreva o playbook (ordem correta) e a conclusão provável.
              </li>
              <li>
                “Internet caiu em 3 POPs, mas rede interna funciona”. Quais hipóteses e como provar em 5 minutos?
              </li>
            </Steps>

            <Callout title="Checklist final (se você sabe isso, você está pronto)" tone="success">
              <UL>
                <li>Você entende core vs borda vs acesso e como isolar incidentes.</li>
                <li>Você reconhece sinais físicos (LOS/CRC/flap/RX power) vs capacidade (drops/queues).</li>
                <li>Você usa loopbacks e testes simples (ping/traceroute) para localizar o ponto de falha.</li>
                <li>Você segue playbook e documenta evidências.</li>
              </UL>
            </Callout>

            <CtaRow />
          </div>
        )
      },

      {
        id: 'recursos',
        title: '14) Recursos (vídeos e leituras recomendadas)',
        summary: 'Links úteis para reforçar a teoria com visual.',
        render: () => (
          <div className="space-y-4">
            <P>Estes links ajudam a “visualizar” o assunto. Assista em paralelo com o conteúdo do módulo.</P>

            <H3>Vídeos (YouTube)</H3>
            <UL>
              <li>
                Arquitetura de ISP / Core vs Edge:{' '}
                <A href="https://www.youtube.com/results?search_query=ISP+network+architecture+core+edge">
                  pesquisar no YouTube
                </A>
              </li>
              <li>
                OSPF do básico:{' '}
                <A href="https://www.youtube.com/results?search_query=OSPF+basics+explained">pesquisar no YouTube</A>
              </li>
              <li>
                MPLS explicado (labels):{' '}
                <A href="https://www.youtube.com/results?search_query=MPLS+labels+explained">pesquisar no YouTube</A>
              </li>
              <li>
                BGP do básico:{' '}
                <A href="https://www.youtube.com/results?search_query=BGP+basics+explained">pesquisar no YouTube</A>
              </li>
              <li>
                DWDM/ótica (visão geral):{' '}
                <A href="https://www.youtube.com/results?search_query=DWDM+basics+optical+networking">
                  pesquisar no YouTube
                </A>
              </li>
            </UL>

            <Callout title="Se quiser, eu deixo com links diretos" tone="info">
              Me diga 2–3 canais que vocês gostam (ou o estilo: “rápido e prático” vs “aula completa”) e eu coloco links diretos
              de vídeos específicos dentro do módulo.
            </Callout>
          </div>
        )
      }
    ]
  },


  // ============================
  // MPLS
  // ============================
  {
    slug: 'mpls',
    topic: 'MPLS',
    title: 'MPLS (curso interno: do zero ao operacional)',
    subtitle: 'Labels explicadas, LDP, transporte no core e L3VPN (VRF/RD/RT) com exemplos e troubleshooting',
    level: 'Misto',
    estMinutes: 160,
    heroImage: { src: '/study/hero-mpls.svg', alt: 'MPLS: labels, LDP e L3VPN' },
    sections: [
      {
        id: 'introducao',
        title: '1) O que é MPLS e por que existe',
        summary: 'MPLS encaminha com labels (rótulos) para simplificar o core.',
        render: () => (
          <div className="space-y-4">
            <P>
              MPLS é uma forma de encaminhar pacotes usando uma <strong className="text-text">label</strong> (um número).
              Isso é útil em backbones porque o core pode ser mais “padronizado” para transportar tráfego.
            </P>
            <Callout title="O que é label?" tone="info">
              Label é um <strong className="text-text">número</strong> que funciona como um “ticket”. O roteador do core
              lê o ticket e sabe para onde encaminhar, sem precisar entender o “conteúdo” do pacote.
            </Callout>
            <H3>Quando MPLS é usado</H3>
            <UL>
              <li>Transporte entre POPs (core)</li>
              <li>Serviços (L3VPN/VRF) para clientes corporativos</li>
              <li>Padronização e escalabilidade</li>
            </UL>
          </div>
        )
      },
      {
        id: 'operacoes-label',
        title: '2) Push, Swap, Pop (como a label muda no caminho)',
        summary: 'Três ações no pacote: colocar, trocar, remover.',
        render: () => (
          <div className="space-y-4">
            <P>
              Pense em três ações:
              <strong className="text-text"> push</strong> (coloca label),{' '}
              <strong className="text-text">swap</strong> (troca label) e{' '}
              <strong className="text-text">pop</strong> (remove label).
            </P>
            <TerminalBlock title="Modelo mental">
              {`PE entrada: PUSH label
P (core): SWAP label
Penúltimo: POP (PHP)
PE saída: entrega para IP/serviço`}
            </TerminalBlock>

            <InteractiveMplsLabelPath />
            <Callout title="PHP (Penultimate Hop Popping)" tone="success">
              O penúltimo roteador remove a label de transporte para “aliviar” o PE final.
            </Callout>
          </div>
        )
      },
      {
        id: 'ldp',
        title: '3) LDP: como os roteadores combinam labels',
        summary: 'LDP ajuda a distribuir labels para destinos (normalmente loopbacks).',
        render: () => (
          <div className="space-y-4">
            <P>
              Para cada destino, os roteadores precisam saber qual label usar. O LDP distribui essas labels. Em operação,
              lembre: se o <strong className="text-text">IGP</strong> está instável, o LDP tende a sofrer também.
            </P>
            <TerminalBlock title="Checagens típicas">
              {`show mpls ldp discovery
show mpls ldp neighbor
show mpls forwarding-table
show ip route <peer-loopback>`}
            </TerminalBlock>
            <Callout title="Sintoma clássico" tone="warn">
              LDP não fecha vizinhança → tráfego MPLS pode falhar (blackhole).
            </Callout>
          </div>
        )
      },
      {
        id: 'lfib',
        title: '4) LFIB/Forwarding Table (onde a mágica acontece)',
        summary: 'É a “tabela” que diz: label X → sai pela interface Y, troca para label Z.',
        render: () => (
          <div className="space-y-4">
            <P>
              A tabela MPLS (LFIB/forwarding-table) é o lugar onde você enxerga o encaminhamento: “se eu receber label
              X, eu envio pela interface Y e troco para label Z”. Isso é o <strong className="text-text">diagnóstico de verdade</strong>.
            </P>
            <TerminalBlock title="Exemplo de checagem">
              {`show mpls forwarding-table
(show mpls ldp bindings / label table - depende do vendor)`}
            </TerminalBlock>
          </div>
        )
      },
      {
        id: 'l3vpn-basico',
        title: '5) L3VPN do zero: VRF, RD e RT',
        summary: 'Separar clientes com tabelas de rotas independentes.',
        render: () => (
          <div className="space-y-4">
            <P>
              L3VPN permite vários clientes no mesmo backbone. Cada cliente tem uma tabela de rotas separada chamada{' '}
              <strong className="text-text">VRF</strong>.
            </P>
            <Callout title="VRF (bem simples)" tone="info">
              VRF é uma “tabela de rotas exclusiva” para um cliente.
            </Callout>
            <UL>
              <li><strong className="text-text">RD</strong>: diferencia prefixos iguais de clientes diferentes.</li>
              <li><strong className="text-text">RT</strong>: controla import/export (rota aparece/some).</li>
            </UL>
            <Callout title="Erro campeão" tone="warn">
              RT errado → rota não aparece na VRF → cliente sem comunicação.
            </Callout>
          </div>
        )
      },
      {
        id: 'duas-labels',
        title: '6) Por que às vezes tem 2 labels? (transporte + serviço)',
        summary: 'No L3VPN, uma label leva ao PE e outra entrega na VRF.',
        render: () => (
          <div className="space-y-4">
            <P>
              Em L3VPN é comum ver duas labels:
            </P>
            <UL>
              <li><strong className="text-text">Label de transporte</strong>: leva até o PE final (core).</li>
              <li><strong className="text-text">Label de serviço</strong>: identifica a VRF/serviço no PE.</li>
            </UL>
            <Callout title="Dica NOC" tone="info">
              Se o pacote chega no PE mas não entra na VRF, o problema pode ser label de serviço/MP-BGP/RT.
            </Callout>
          </div>
        )
      },
      {
        id: 'troubleshooting',
        title: '7) Troubleshooting completo (passo a passo NOC)',
        summary: 'Checklist prático para “cliente L3VPN sem comunicação”.',
        render: () => (
          <div className="space-y-4">
            <TerminalBlock title="Fluxo (L3VPN)">
              {`1) Link CE (porta/VLAN) OK?
2) VRF ok e interface no VRF?
3) VRF tem rotas locais/remotas?
4) RT import/export ok?
5) MP-BGP/VPNv4 ok?
6) Core: IGP estável?
7) LDP vizinhos up? labels presentes?
8) Teste dentro da VRF (ping/traceroute)`}
            </TerminalBlock>
            <TerminalBlock title="Comandos (genéricos)">
              {`show interface <ce-link>
show route vrf <vrf>
show bgp vpnv4 (ou equivalente)
show mpls ldp neighbor
show mpls forwarding-table`}
            </TerminalBlock>
            <CtaRow topic="MPLS" />
          </div>
        )
      },
      {
        id: 'simulacao',
        title: '8) Simulação: “filial não fala com matriz” (com causa raiz)',
        summary: 'Treine o raciocínio e a coleta de evidências.',
        render: () => (
          <div className="space-y-4">
            <P>
              Você recebe chamado: “Filial X não acessa Matriz”. O cliente usa L3VPN.
            </P>
            <H3>Passos</H3>
            <Steps>
              <li>Confirmar IPs e prefixos envolvidos (o que deve alcançar o que?).</li>
              <li>Verificar link CE e IP da interface (camada 1/3).</li>
              <li>Verificar VRF: rotas locais existem?</li>
              <li>Verificar se rotas remotas entram na VRF (RT).</li>
              <li>Se rotas existem, verificar core: LDP/labels e IGP.</li>
              <li>Conclusão: documentar causa (ex.: RT alterado / LDP flapping / link degradado).</li>
            </Steps>
            <Callout title="Causa raiz típica (treino)" tone="warn">
              Alteração de RT (import/export) em um PE faz sumir rotas e derruba o serviço.
            </Callout>
          </div>
        )
      }
    ]
  },

  // ============================
  // SFP / ÓPTICA
  // ============================
  {
    slug: 'sfp',
    topic: 'SFP / Óptica',
    title: 'SFP / Óptica (do zero ao troubleshooting NOC)',
    subtitle:
      'Tipos (SR/LR/ER/ZR/BiDi), DOM (TX/RX/Temp/Bias), orçamento óptico e playbooks para LOS/CRC/flaps — com simulações',
    level: 'Misto',
    estMinutes: 170,
    heroImage: { src: '/study/hero-sfp.svg', alt: 'SFP: potência TX/RX, LOS e erros' },
    sections: [
      {
        id: 'visao-geral',
        title: '0) Visão geral e como navegar (leia primeiro)',
        summary: 'Como usar o módulo (aula por vez), o que você vai aprender e onde ficam os playbooks/simulações.',
        render: () => (
          <div className="space-y-4">
            <Callout title="Como navegar" tone="info">
              <div className="space-y-2">
                <P>
                  Este curso usa o formato <strong className="text-text">aula por vez</strong>. Use a lista de aulas à esquerda
                  (ou os links abaixo) para avançar. Se você estiver no <strong className="text-text">Modo foco</strong>, a lista pode
                  ficar escondida — role até o fim e use <strong className="text-text">Próxima aula</strong>.
                </P>
              </div>
            </Callout>

            <H3>O que você vai dominar</H3>
            <UL>
              <li>Diferença entre <strong className="text-text">SFP bom</strong> e <strong className="text-text">fibra ruim</strong> (sintomas e provas).</li>
              <li>Tipos SR/LR/ER/ZR, BiDi, DAC/AOC (quando usar e armadilhas).</li>
              <li><strong className="text-text">DOM</strong> (TX/RX/Temperatura/Bias) e interpretação prática.</li>
              <li>Orçamento óptico (link budget) e por que <strong className="text-text">intermitência</strong> é quase sempre camada 1/2.</li>
              <li>Playbooks NOC para LOS/CRC/flap + checklist de campo.</li>
            </UL>

            <H3>Atalhos</H3>
            <div className="flex flex-wrap gap-2">
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#fundamentos">Fundamentos</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#tipos">Tipos</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#dom">DOM</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#troubleshooting">Troubleshooting</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#simulado">Incidente simulado</a>
            </div>

            <CtaRow topic="sfp" label="Mini-quiz SFP (20)" />
          </div>
        ),
      },

      {
        id: 'fundamentos',
        title: '1) Fundamentos: o que é SFP e por que ele derruba link',
        summary: 'Entenda a peça, os padrões e as partes “invisíveis” (laser, fotodiodo, DOM).',
        render: () => (
          <div className="space-y-4">
            <P>
              <strong className="text-text">SFP</strong> (Small Form-factor Pluggable) é o transceiver (módulo) que faz a ponte entre
              o equipamento (switch/roteador) e o meio físico (fibra/cordão/DWDM). Ele tem um{' '}
              <strong className="text-text">laser</strong> para transmitir (TX) e um <strong className="text-text">receptor</strong>{' '}
              (fotodiodo) para receber (RX).
            </P>
            <P>
              A operação do NOC quase sempre gira em torno de 4 perguntas: o link caiu por{' '}
              <strong className="text-text">perda de luz (LOS)</strong>? por <strong className="text-text">erro (CRC)</strong>? por{' '}
              <strong className="text-text">intermitência (flap)</strong>? ou por <strong className="text-text">capacidade/filas</strong>?
              Este módulo te ensina a separar essas causas sem “chute”.
            </P>

            <Callout title="Termos que você vai ver em alarmes e logs">
              <UL
                items={[
                  <span key="los">
                    <strong className="text-text">LOS</strong> (Loss of Signal): o receptor não enxerga luz suficiente.
                  </span>,
                  <span key="dom">
                    <strong className="text-text">DOM/DDM</strong>: telemetria do SFP (TX/RX/Temp/Bias).
                  </span>,
                  <span key="crc">
                    <strong className="text-text">CRC / input errors</strong>: erro típico de camada 1/2 (sujeira, emenda, SFP, DWDM).
                  </span>,
                  <span key="flap">
                    <strong className="text-text">Flap</strong>: sobe/desce; pode ser óptica, energia, porta, patch, temperatura.
                  </span>,
                ]}
              />
            </Callout>
          </div>
        ),
      },
      {
        id: 'tipos',
        title: '2) Tipos de SFP (SR/LR/ER/ZR, DAC, AOC, BiDi) — sem confusão',
        summary: 'Como escolher o tipo certo e evitar incompatibilidade.',
        render: () => (
          <div className="space-y-4">
            <P>
              O erro mais comum em campo é trocar o SFP por “qualquer um” e achar que resolve. Mas SFP tem{' '}
              <strong className="text-text">tipo</strong>, <strong className="text-text">alcance</strong> e{' '}
              <strong className="text-text">comprimento de onda (λ)</strong>.
            </P>

            <Callout title="Mapa rápido (bem prático)">
              <UL
                items={[
                  <span key="sr">
                    <strong className="text-text">SR</strong>: curto alcance (geralmente multimodo). Bom para rack/sala.
                  </span>,
                  <span key="lr">
                    <strong className="text-text">LR</strong>: longo alcance em monomodo (metro/cidade curta).
                  </span>,
                  <span key="er">
                    <strong className="text-text">ER/ZR</strong>: distâncias maiores (dependendo do link budget e do DWDM/OTN).
                  </span>,
                  <span key="dac">
                    <strong className="text-text">DAC/AOC</strong>: cabos diretos (curto alcance), comuns em datacenter.
                  </span>,
                  <span key="bidi">
                    <strong className="text-text">BiDi</strong>: usa 2 comprimentos de onda na mesma fibra (TX/RX diferentes).
                  </span>,
                ]}
              />
            </Callout>

            <P>
              <strong className="text-text">Regra de ouro:</strong> o que define “se vai funcionar” é o conjunto{' '}
              <strong className="text-text">tipo + λ + conector + fibra + perda total (dB)</strong>.
            </P>
          </div>
        ),
      },
      {
        id: 'dom',
        title: '3) DOM (TX/RX/Temp/Bias): como interpretar como um profissional',
        summary: 'Aprenda a ler DOM e conectar com sintomas (CRC, perda, flaps).',
        render: () => (
          <div className="space-y-4">
            <P>
              DOM (Digital Optical Monitoring) mostra sinais que ajudam a separar “fibra ruim” de “SFP ruim”. Os quatro
              valores mais úteis são <strong className="text-text">TX Power</strong>, <strong className="text-text">RX Power</strong>,{' '}
              <strong className="text-text">Temperature</strong> e <strong className="text-text">Laser Bias</strong>.
            </P>

            <InteractiveSfpDom />

            <Callout title="Como pensar (modelo mental)">
              <UL
                items={[
                  <span key="rxlow">
                    <strong className="text-text">RX muito baixo</strong> → atenuação alta/rompimento/sujeira/DWDM/canal.
                  </span>,
                  <span key="txodd">
                    <strong className="text-text">TX estranho</strong> → SFP forçando, incompatibilidade, defeito, configuração.
                  </span>,
                  <span key="hot">
                    <strong className="text-text">Temp alta + Bias alto</strong> → módulo stressado (pode flap e morrer).
                  </span>,
                  <span key="stable">
                    DOM “ok” mas problema existe → olhe <strong className="text-text">filas/drops</strong>, <strong className="text-text">MTU</strong>,{' '}
                    <strong className="text-text">microbursts</strong>.
                  </span>,
                ]}
              />
            </Callout>
          </div>
        ),
      },
      {
        id: 'orcamento',
        title: '4) Orçamento óptico (link budget) — o porquê do “funciona aqui, não funciona lá”',
        summary: 'Some perdas e entenda limites do receptor.',
        render: () => (
          <div className="space-y-4">
            <P>
              Link budget é a conta de “quanta luz sai” menos “quanta luz se perde” até chegar no receptor. Se o RX fica
              abaixo do limite, aparece <strong className="text-text">CRC</strong>, <strong className="text-text">perda</strong> e{' '}
              <strong className="text-text">flap</strong>.
            </P>

            <Steps
              steps={[
                {
                  title: 'Passo 1: descubra TX típico e sensibilidade RX',
                  body: (
                    <P>
                      No datasheet do transceiver você vê faixa de TX e faixa aceitável de RX (sensibilidade e overload).
                    </P>
                  ),
                },
                {
                  title: 'Passo 2: some as perdas do caminho',
                  body: (
                    <UL
                      items={[
                        'Fibra (dB/km)',
                        'Emendas',
                        'Conectores/patch panels',
                        'Splitters (se houver)',
                        'DWDM/OTN (se houver)',
                      ]}
                    />
                  ),
                },
                {
                  title: 'Passo 3: compare com o RX medido no DOM',
                  body: (
                    <P>
                      Se DOM já está perto do limite, qualquer sujeira/variação vira instabilidade. NOC deve recomendar
                      limpeza, teste OTDR e revisão de rota.
                    </P>
                  ),
                },
              ]}
            />
          </div>
        ),
      },
      {
        id: 'sintomas',
        title: '5) Sintomas clássicos e o que eles significam',
        summary: 'Uma tabela mental: LOS, CRC, flaps, RX oscilando.',
        render: () => (
          <div className="space-y-4">
            <Callout title="Mapa de sintomas → suspeitos">
              <UL
                items={[
                  <span key="los">
                    <strong className="text-text">LOS / link down</strong>: rompimento, patch desconectado, transceiver morto, porta ruim.
                  </span>,
                  <span key="crc">
                    <strong className="text-text">CRC subindo</strong>: sujeira, emenda ruim, microdobras, SFP degradando, canal DWDM.
                  </span>,
                  <span key="flap">
                    <strong className="text-text">Flap aleatório</strong>: temperatura, energia, patch mal encaixado, SFP instável.
                  </span>,
                  <span key="rxosc">
                    <strong className="text-text">RX oscila</strong>: sujeira/contato, vibração, caixa mal fechada, problema óptico intermitente.
                  </span>,
                ]}
              />
            </Callout>

            <TerminalBlock
              title="Comandos típicos (exemplos genéricos)"
              lines={[
                'show interfaces | include error|CRC|drop',
                'show interface transceiver detail',
                'show logging | include LOS|link|down|up',
              ]}
            />
          </div>
        ),
      },
      {
        id: 'playbook',
        title: '6) Playbook NOC: como fechar diagnóstico sem “achismo”',
        summary: 'Um fluxo repetível: impacto → físico → L3 → capacidade.',
        render: () => (
          <div className="space-y-4">
            <Steps
              steps={[
                {
                  title: '1) Confirme o impacto',
                  body: <P>Quais POPs/serviços? Total ou parcial? Começou quando? Mudança recente?</P>,
                },
                {
                  title: '2) Camada 1 primeiro (sempre)',
                  body: (
                    <P>
                      Link down? LOS? DOM (RX/TX/Temp/Bias)? CRC? Flaps no log? Sem isso, você perde tempo olhando BGP.
                    </P>
                  ),
                },
                {
                  title: '3) Diferencie “fibra” vs “SFP/porta”',
                  body: (
                    <UL
                      items={[
                        'Troca controlada de SFP (A/B) e patch (se possível).',
                        'Se RX baixo nos dois lados, suspeite do caminho (fibra/DWDM).',
                        'Se só um lado degrada, suspeite do módulo/porta daquele lado.',
                      ]}
                    />
                  ),
                },
                {
                  title: '4) Se físico ok, vá para L3 e capacidade',
                  body: (
                    <P>
                      DOM pode estar ok e ainda assim existir drop por fila, microburst ou MTU. Verifique counters de drops
                      e latência.
                    </P>
                  ),
                },
              ]}
            />
          </div>
        ),
      },
      {
        id: 'checklist-campo',
        title: '7) Checklist de campo (o que pedir para o técnico)',
        summary: 'O que realmente resolve: limpeza, inspeção e medições.',
        render: () => (
          <div className="space-y-4">
            <Callout title="Checklist prático">
              <UL
                items={[
                  'Limpar conectores (ferramenta adequada) e reinspecionar.',
                  'Trocar patch/cordão (testado).',
                  'Confirmar acomodação (raio de curvatura) e identificar microdobras.',
                  'Medir potência/OTDR (quando aplicável) e registrar dB.',
                  'Validar rota física (evitar redundância falsa).',
                ]}
              />
            </Callout>
            <P>
              Padronize: sempre peça evidência (foto do DOM, foto do patch, log de flaps). Isso reduz “resolução fantasma”.
            </P>
          </div>
        ),
      },
      {
        id: 'simulacao',
        title: '8) Incidente simulado: CRC intermitente em horário aleatório',
        summary: 'Treine a sequência correta de diagnóstico.',
        render: () => {
          const nodes: ScenarioNode[] = [
            {
              id: 'start',
              title: 'Alarme',
              text: 'Link POP-A ↔ POP-B está UP, mas CRC/input errors sobem e há queixas de “vai e volta”. O que você checa primeiro?',
              choices: [
                { label: 'BGP/Internet', next: 'wrong1' },
                { label: 'Camada 1 (DOM + CRC + flaps)', next: 'dom' },
                { label: 'Reiniciar porta', next: 'wrong2' },
              ],
            },
            {
              id: 'wrong1',
              title: 'Consequência',
              text: 'Você perdeu tempo: BGP está ok. O problema é físico/intermitente. Volte e siga o playbook.',
              choices: [{ label: 'Voltar', next: 'start' }],
            },
            {
              id: 'wrong2',
              title: 'Consequência',
              text: 'Reiniciar pode mascarar por alguns minutos, mas não resolve causa raiz. Volte e colete evidências.',
              choices: [{ label: 'Voltar', next: 'start' }],
            },
            {
              id: 'dom',
              title: 'Coleta',
              text: 'DOM mostra RX oscilando e temperatura normal. CRC sobe mais em dias quentes. Próximo passo?',
              choices: [
                { label: 'Solicitar limpeza/troca de patch + revisar acomodação', next: 'good' },
                { label: 'Trocar roteador inteiro', next: 'bad3' },
              ],
            },
            {
              id: 'bad3',
              title: 'Consequência',
              text: 'Trocar roteador inteiro é caro e raramente necessário. Intermitência com RX oscilando aponta para contato/sujeira/rota.',
              choices: [{ label: 'Voltar', next: 'dom' }],
            },
            {
              id: 'good',
              title: 'Fechamento',
              text: 'Após limpeza e troca de patch, RX estabiliza e CRC zera. Você registrou evidências e fechou causa raiz.',
              choices: [{ label: 'Concluir', next: 'good' }],
            },
          ];
          return (
            <div className="space-y-4">
              <ScenarioSim nodes={nodes} />
              <Callout title="Lição">
                Intermitência + CRC quase sempre começa em camada 1/2. DOM ajuda, mas evidência (histórico, flaps, troca A/B)
                fecha diagnóstico.
              </Callout>
            </div>
          );
        },
      },
    ],
  },

  // ============================
  // BGP
  // ============================
  {
    slug: 'bgp',
    topic: 'BGP',
    title: 'BGP (do zero ao avançado — borda, política e troubleshooting)',
    subtitle:
      'eBGP vs iBGP, atributos (LocalPref/AS-PATH/MED/Communities), filtros anti-leak, RPKI e playbooks de Internet parcial',
    level: 'Misto',
    estMinutes: 200,
    heroImage: { src: '/study/hero-bgp.svg', alt: 'BGP: políticas, peering e troubleshooting' },
    sections: [
      {
        id: 'visao-geral',
        title: '0) Visão geral e como navegar (leia primeiro)',
        summary: 'Como usar o módulo (aula por vez), o que você vai aprender e onde ficam os playbooks/simulações.',
        render: () => (
          <div className="space-y-4">
            <Callout title="Como navegar" tone="info">
              <div className="space-y-2">
                <P>
                  Este curso usa o formato <strong className="text-text">aula por vez</strong>. Use a lista de aulas à esquerda
                  (ou os links abaixo) para avançar. Se você estiver no <strong className="text-text">Modo foco</strong>, a lista pode
                  ficar escondida — role até o fim e use <strong className="text-text">Próxima aula</strong>.
                </P>
              </div>
            </Callout>

            <H3>O que você vai dominar</H3>
            <UL>
              <li>Diferença entre <strong className="text-text">BGP bom</strong> e <strong className="text-text">fibra ruim</strong> (sintomas e provas).</li>
              <li>Tipos SR/LR/ER/ZR, BiDi, DAC/AOC (quando usar e armadilhas).</li>
              <li><strong className="text-text">DOM</strong> (TX/RX/Temperatura/Bias) e interpretação prática.</li>
              <li>Orçamento óptico (link budget) e por que <strong className="text-text">intermitência</strong> é quase sempre camada 1/2.</li>
              <li>Playbooks NOC para LOS/CRC/flap + checklist de campo.</li>
            </UL>

            <H3>Atalhos</H3>
            <div className="flex flex-wrap gap-2">
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#o-que-e">O que é</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#basico">Básico</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#atributos">Atributos</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#playbooks">Playbooks</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#incidente">Incidente simulado</a>
            </div>

            <CtaRow topic="bgp" label="Mini-quiz BGP (20)" />
          </div>
        ),
      },

      {
        id: 'fundamentos',
        title: '1) BGP do zero: o que ele resolve e o que ele NÃO resolve',
        summary: 'BGP é protocolo de roteamento entre redes (AS). Ele é política — não “melhor caminho” por latência.',
        render: () => (
          <div className="space-y-4">
            <P>
              BGP é o protocolo usado para trocar rotas entre <strong className="text-text">Sistemas Autônomos (AS)</strong>.
              Ele é o coração de <strong className="text-text">Internet/IX/Upstreams</strong> e também aparece dentro do provedor
              (iBGP) para distribuir rotas.
            </P>
            <Callout title="Tradução simples">
              <UL
                items={[
                  <span key="policy">
                    BGP é <strong className="text-text">política</strong>: você escolhe caminho por regras (ex.: preferir IX vs upstream).
                  </span>,
                  <span key="not-igp">
                    BGP não substitui IGP: dentro do backbone você usa IGP/MPLS; BGP “senta em cima” disso.
                  </span>,
                  <span key="slow">
                    BGP pode ser “mais lento” que falha física: se o link flapa, o problema é camada 1 antes de BGP.
                  </span>,
                ]}
              />
            </Callout>
          </div>
        ),
      },
      {
        id: 'sessao',
        title: '2) Sessão BGP: estados, timers e o que derruba de verdade',
        summary: 'Idle → Connect → OpenSent → OpenConfirm → Established (e por que cai).',
        render: () => (
          <div className="space-y-4">
            <P>
              Para uma sessão subir, precisa: reachability L3 (rota), TCP (porta 179), parâmetros (ASN, senha MD5 se houver),
              e no iBGP normalmente precisa de <strong className="text-text">next-hop reachability</strong>.
            </P>
            <TerminalBlock
              title="Checklist rápido (quando a sessão não sobe)"
              lines={[
                '1) Ping/traceroute até o neighbor',
                '2) Porta 179 liberada? ACL/Firewall/NAT?',
                '3) ASN correto? senha correta?',
                '4) No iBGP: há rota até o NEXT-HOP?',
                '5) Mudança recente? manutenção?',
              ]}
            />
            <Callout title="Erros típicos (na prática)">
              <UL
                items={[
                  'Sem rota até o neighbor (IGP caiu, filtro, VRF errada).',
                  'TCP bloqueado (ACL/firewall).',
                  'TTL/EBGP multihop mal configurado.',
                  'Política derrubando next-hop (iBGP) → rotas recebidas mas tráfego morre.',
                ]}
              />
            </Callout>
          </div>
        ),
      },
      {
        id: 'atributos',
        title: '3) Atributos BGP (o que o NOC realmente precisa dominar)',
        summary: 'LocalPref decide saída; AS-PATH e MED refinam; Communities são “comandos remotos”.',
        render: () => (
          <div className="space-y-4">
            <P>
              O segredo do BGP é entender o “jogo de prioridades”. No dia a dia, o mais importante costuma ser:
              <strong className="text-text"> LocalPref</strong>, <strong className="text-text">AS-PATH</strong>,{' '}
              <strong className="text-text">MED</strong> e <strong className="text-text">Communities</strong>.
            </P>
            <Callout title="Resumo operacional">
              <UL
                items={[
                  <span key="lp">
                    <strong className="text-text">LocalPref</strong>: regra interna para escolher por onde sair (maior geralmente ganha).
                  </span>,
                  <span key="aspath">
                    <strong className="text-text">AS-PATH</strong>: “tamanho do caminho” (menor tende a ganhar se LocalPref empatar).
                  </span>,
                  <span key="med">
                    <strong className="text-text">MED</strong>: sugestão de entrada (muito usado entre mesmos AS vizinhos).
                  </span>,
                  <span key="comm">
                    <strong className="text-text">Communities</strong>: marcações para aplicar políticas (prefira/evite, blackhole, etc.).
                  </span>,
                ]}
              />
            </Callout>
          </div>
        ),
      },
      {
        id: 'bestpath',
        title: '4) Best Path (interativo): por que essa rota ganhou?',
        summary: 'Simule a escolha e entenda o raciocínio.',
        render: () => (
          <div className="space-y-4">
            <InteractiveBgpBestPath />
            <P>
              Isso é uma versão simplificada para estudo. Em produção, o algoritmo inclui outras etapas (weight, originator-id,
              IGP cost, router-id, etc.). O importante é dominar a lógica de{' '}
              <strong className="text-text">política primeiro</strong> e “técnica depois”.
            </P>
          </div>
        ),
      },
      {
        id: 'edge',
        title: '5) Upstream vs IX vs CDN: como desenhar e não se enrolar',
        summary: 'Quem é quem na borda e quais rotas você espera ver.',
        render: () => (
          <div className="space-y-4">
            <Callout title="Tradução simples">
              <UL
                items={[
                  <span key="up">
                    <strong className="text-text">Upstream/Transit</strong>: te dá “a Internet toda” (pago). Ideal ter 2+.
                  </span>,
                  <span key="ix">
                    <strong className="text-text">IX/Peering</strong>: troca tráfego direto com redes no IX (mais barato/baixa latência).
                  </span>,
                  <span key="cdn">
                    <strong className="text-text">CDN/Cache</strong>: conteúdo local (vídeo/updates), reduz trânsito.
                  </span>,
                ]}
              />
            </Callout>
            <P>
              NOC precisa olhar não só “sessão up”, mas também <strong className="text-text">quantidade de rotas</strong> e{' '}
              <strong className="text-text">rota default</strong> (quando aplicável). Sessão up com 0 rotas = “internet morta”.
            </P>
          </div>
        ),
      },
      {
        id: 'filtros',
        title: '6) Filtros anti-leak: como evitar virar notícia ruim',
        summary: 'Prefix-list, max-prefix, communities e higiene de anúncios.',
        render: () => (
          <div className="space-y-4">
            <P>
              “Route leak” acontece quando você anuncia para um vizinho rotas que não deveria (ex.: passar rotas de um
              upstream para outro). Isso pode derrubar sua rede e a de terceiros. Treinamento interno deve padronizar
              políticas mínimas.
            </P>
            <Callout title="Checklist mínimo de higiene">
              <UL
                items={[
                  'Prefix-lists para o que você anuncia (somente seus blocos).',
                  'Max-prefix para se proteger de tabelas “explodindo”.',
                  'Filtrar bogons/martians e rotas muito específicas se sua política exigir.',
                  'Logging e alarme de variação brusca de rotas recebidas.',
                ]}
              />
            </Callout>
          </div>
        ),
      },
      {
        id: 'troubleshooting',
        title: '7) Playbooks NOC: Internet caiu / Internet parcial / Latência alta',
        summary: 'Fluxos de diagnóstico rápidos e repetíveis.',
        render: () => (
          <div className="space-y-4">
            <Steps
              steps={[
                {
                  title: 'Caso A: “Internet caiu” em vários POPs',
                  body: (
                    <UL
                      items={[
                        'Verifique backbone interno (loopbacks, latência) — se interno falha, não é BGP.',
                        'No border: sessão BGP está up? quantas rotas? default existe?',
                        'Houve mudança? manutenção? saturação no link de saída?',
                      ]}
                    />
                  ),
                },
                {
                  title: 'Caso B: “Internet parcial” (alguns sites abrem, outros não)',
                  body: (
                    <UL
                      items={[
                        'Checar rotas específicas (prefixo do site) e bestpath.',
                        'Checar communities/policies e se houve alteração no LocalPref.',
                        'Checar MTU/MSS e perda (às vezes parece BGP, mas é físico/filas).',
                      ]}
                    />
                  ),
                },
                {
                  title: 'Caso C: “Latência alta”',
                  body: (
                    <UL
                      items={[
                        'Traceroute para ver mudança de caminho (failover).',
                        'Verificar se tráfego “fugiu” do IX para o upstream (policy).',
                        'Verificar congestionamento no link de saída.',
                      ]}
                    />
                  ),
                },
              ]}
            />
          </div>
        ),
      },
      {
        id: 'simulacao',
        title: '8) Incidente simulado: sessão up, mas Internet não funciona',
        summary: 'Treine o diagnóstico: sessão up ≠ serviço ok.',
        render: () => {
          const nodes: ScenarioNode[] = [
            {
              id: 'start',
              title: 'Chamado',
              text: 'Usuários reclamam: “Internet caiu”. No border, a sessão eBGP está Established. O que você verifica agora?',
              choices: [
                { label: 'Quantidade de rotas recebidas / rota default', next: 'routes' },
                { label: 'Reiniciar BGP', next: 'bad1' },
                { label: 'Trocar SFP', next: 'bad2' },
              ],
            },
            {
              id: 'bad1',
              title: 'Consequência',
              text: 'Resetar BGP sem evidência pode piorar e aumentar o tempo de indisponibilidade.',
              choices: [{ label: 'Voltar', next: 'start' }],
            },
            {
              id: 'bad2',
              title: 'Consequência',
              text: 'Trocar SFP sem indício físico é chute. Sessão up indica L3/TCP ok (pelo menos até o neighbor).',
              choices: [{ label: 'Voltar', next: 'start' }],
            },
            {
              id: 'routes',
              title: 'Evidência',
              text: 'Você vê que a sessão está up, mas rotas recebidas = 0 (ou despencou). Qual hipótese mais provável?',
              choices: [
                { label: 'Filtro/má política no neighbor ou max-prefix', next: 'good' },
                { label: 'DNS dos clientes', next: 'bad3' },
              ],
            },
            {
              id: 'bad3',
              title: 'Consequência',
              text: 'DNS pode causar “alguns sites não abrem”, mas não explica rotas recebidas = 0 na borda.',
              choices: [{ label: 'Voltar', next: 'routes' }],
            },
            {
              id: 'good',
              title: 'Fechamento',
              text: 'Você escalona com evidência: sessão up, rotas 0/queda brusca. Ajuste de policy/max-prefix resolve e rotas voltam.',
              choices: [{ label: 'Concluir', next: 'good' }],
            },
          ];
          return (
            <div className="space-y-4">
              <ScenarioSim nodes={nodes} />
              <Callout title="Lição">
                Em BGP, “sessão up” só garante o canal. O serviço depende de rotas, next-hop e política.
              </Callout>
            </div>
          );
        },
      },
    ],
  },

  // ============================
  // SFTP
  // ============================
  {
    slug: 'sftp',
    topic: 'SFTP',
    title: 'SFTP (do zero ao troubleshooting avançado)',
    subtitle:
      'SFTP ≠ FTP. Entenda SSH, autenticação por chave, performance (latência/janela), MTU/MSS e playbooks para “arquivo grande falha”.',
    level: 'Misto',
    estMinutes: 150,
    heroImage: { src: '/study/hero-sftp.svg', alt: 'SFTP: SSH, autenticação e troubleshooting' },
    sections: [
      {
        id: 'visao-geral',
        title: '0) Visão geral e como navegar (leia primeiro)',
        summary: 'Como usar o módulo (aula por vez), o que você vai aprender e onde ficam os playbooks/simulações.',
        render: () => (
          <div className="space-y-4">
            <Callout title="Como navegar" tone="info">
              <div className="space-y-2">
                <P>
                  Este curso usa o formato <strong className="text-text">aula por vez</strong>. Use a lista de aulas à esquerda
                  (ou os links abaixo) para avançar. Se você estiver no <strong className="text-text">Modo foco</strong>, a lista pode
                  ficar escondida — role até o fim e use <strong className="text-text">Próxima aula</strong>.
                </P>
              </div>
            </Callout>

            <H3>O que você vai dominar</H3>
            <UL>
              <li>Diferença entre <strong className="text-text">SFTP bom</strong> e <strong className="text-text">fibra ruim</strong> (sintomas e provas).</li>
              <li>Tipos SR/LR/ER/ZR, BiDi, DAC/AOC (quando usar e armadilhas).</li>
              <li><strong className="text-text">DOM</strong> (TX/RX/Temperatura/Bias) e interpretação prática.</li>
              <li>Orçamento óptico (link budget) e por que <strong className="text-text">intermitência</strong> é quase sempre camada 1/2.</li>
              <li>Playbooks NOC para LOS/CRC/flap + checklist de campo.</li>
            </UL>

            <H3>Atalhos</H3>
            <div className="flex flex-wrap gap-2">
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#fundamentos">Fundamentos</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#ssh">SSH & SFTP</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#handshake">Handshake</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#playbooks">Playbooks</a>
              <a className="rounded-full border border-line/50 bg-card/20 px-3 py-1 text-xs text-text hover:bg-card/35" href="#simulado">Incidente simulado</a>
            </div>

            <CtaRow topic="sftp" label="Mini-quiz SFTP (20)" />
          </div>
        ),
      },

      {
        id: 'intro',
        title: '1) SFTP do zero: o que é e por que dá problema “misterioso”',
        summary: 'SFTP roda dentro do SSH. Se você não entende SSH, você só “tenta de novo”.',
        render: () => (
          <div className="space-y-4">
            <P>
              <strong className="text-text">SFTP</strong> (SSH File Transfer Protocol) é um protocolo de transferência de arquivos que roda
              dentro do <strong className="text-text">SSH</strong>. Ele não é FTP/FTPS. Isso muda portas, logs, autenticação e troubleshooting.
            </P>
            <Callout title="Tradução prática">
              <UL
                items={[
                  'SFTP usa a porta 22 (por padrão) e o mesmo canal criptografado do SSH.',
                  'Problemas podem ser rede (perda/MTU), autenticação (chaves), servidor (permissão/disk/quota) ou criptografia (CPU).',
                  '“Arquivo pequeno vai, grande falha” é pista forte de MTU/MSS ou perda intermitente.',
                ]}
              />
            </Callout>
          </div>
        ),
      },
      {
        id: 'handshake',
        title: '2) Por dentro do SFTP: conexão → KEX → auth → subsystem → transferência (interativo)',
        summary: 'Entenda em qual etapa cada erro acontece.',
        render: () => (
          <div className="space-y-4">
            <InteractiveSftpHandshake />
            <P>
              O NOC precisa mapear o erro à etapa. Ex.: “Connection timed out” é antes de SSH; “Permission denied (publickey)”
              é autenticação; “Subsystem request failed” é configuração do servidor.
            </P>
          </div>
        ),
      },
      {
        id: 'autenticacao',
        title: '3) Autenticação por senha vs chave (e os erros clássicos)',
        summary: 'Como chaves funcionam e por que “publickey” falha.',
        render: () => (
          <div className="space-y-4">
            <P>
              Em chave pública, o cliente tem a <strong className="text-text">private key</strong> e o servidor guarda a <strong className="text-text">public key</strong> em
              <strong className="text-text"> authorized_keys</strong>. Se permissões de pasta/arquivo estão erradas, o SSH frequentemente recusa a chave.
            </P>
            <Callout title="Checklist rápido quando dá “Permission denied (publickey)”">
              <UL
                items={[
                  'Usuário correto? (muitos falham por usar user errado)',
                  'Arquivo authorized_keys correto e sem caracteres estranhos',
                  'Permissões da home/.ssh/authorized_keys (não pode ser “aberto demais”)',
                  'Chave compatível (algoritmo) e não expirada/bloqueada por política',
                ]}
              />
            </Callout>
            <TerminalBlock
              title="Comandos úteis (cliente)"
              lines={[
                'sftp -v usuario@servidor',
                'ssh -v usuario@servidor',
                'ssh -i chave.pem usuario@servidor',
              ]}
            />
          </div>
        ),
      },
      {
        id: 'performance',
        title: '4) Performance e estabilidade: latência, janela TCP, criptografia e disco',
        summary: 'Por que SFTP pode ser “lento” mesmo com link bom.',
        render: () => (
          <div className="space-y-4">
            <P>
              Transferência depende de fatores do caminho e do servidor. Mesmo com 1 Gbps, alta latência ou perda derruba throughput.
              Além disso, criptografia consome CPU: em servidores fracos, o gargalo é processador, não rede.
            </P>
            <Callout title="Sinais e hipóteses">
              <UL
                items={[
                  'Velocidade baixa mas estável: latência alta/janela TCP pequena/limitação no servidor.',
                  'Velocidade cai e volta: perda intermitente, fila estourando, Wi‑Fi/rádio, ou disco I/O.',
                  'Servidor com CPU 90% durante transferência: criptografia é o gargalo.',
                ]}
              />
            </Callout>
          </div>
        ),
      },
      {
        id: 'mtu',
        title: '5) “Arquivo grande falha”: MTU/MSS e o bug que parece aleatório',
        summary: 'Um dos problemas mais comuns em redes com MPLS/VPN/PPPoE.',
        render: () => (
          <div className="space-y-4">
            <P>
              Quando há overhead (ex.: MPLS, PPPoE, túnel), a MTU efetiva diminui. Se o caminho bloqueia ICMP Fragmentation Needed,
              o TCP não ajusta MSS corretamente, e conexões podem travar em pacotes grandes — SFTP sofre muito.
            </P>
            <Callout title="Sintoma clássico">
              Arquivo pequeno funciona. Arquivo grande trava no meio. Ping normal funciona. HTTP pode “parecer ok”.
            </Callout>
            <Steps
              steps={[
                {
                  title: 'Teste 1: ping com DF e tamanho',
                  body: (
                    <TerminalBlock
                      title="Exemplos"
                      lines={[
                        'ping -M do -s 1472 servidor  # Linux (ajuste até passar)',
                        'ping -f -l 1472 servidor    # Windows (ajuste até passar)',
                      ]}
                    />
                  ),
                },
                {
                  title: 'Teste 2: ajustar MSS/MTU (mitigação)',
                  body: <P>Em ambientes corporativos, ajustar MSS em bordas/túneis resolve rapidamente enquanto a causa raiz é tratada.</P>,
                },
                {
                  title: 'Teste 3: verificar ICMP e políticas',
                  body: <P>Bloquear ICMP essencial quebra Path MTU Discovery. Em redes corporativas, isso acontece muito.</P>,
                },
              ]}
            />
          </div>
        ),
      },
      {
        id: 'playbook',
        title: '6) Playbook NOC: SFTP não conecta / autentica / transfere',
        summary: 'Diagnóstico por etapa: rede → SSH → auth → subsystem → transferência.',
        render: () => (
          <div className="space-y-4">
            <Steps
              steps={[
                {
                  title: 'A) Não conecta (timeout)',
                  body: <UL items={['Ping/traceroute', 'Porta 22 liberada (ACL/firewall)', 'DNS/rota/VRF corretos']} />,
                },
                {
                  title: 'B) Conecta mas não autentica',
                  body: <UL items={['Usuário/senha', 'Chaves e permissões .ssh', 'Política do servidor (AllowUsers/Match)']} />,
                },
                {
                  title: 'C) Autentica mas não transfere / trava',
                  body: <UL items={['MTU/MSS', 'Perda/jitter', 'CPU/disco/quota', 'Timeouts, window size']} />,
                },
              ]}
            />
          </div>
        ),
      },
      {
        id: 'simulacao',
        title: '7) Incidente simulado: arquivo pequeno vai, grande falha',
        summary: 'Treine o diagnóstico MTU/MSS vs “culpa do servidor”.',
        render: () => {
          const nodes: ScenarioNode[] = [
            {
              id: 'start',
              title: 'Chamado',
              text: 'Cliente: “SFTP conecta e lista diretórios, mas ao enviar arquivo grande trava no meio.” O que você testa primeiro?',
              choices: [
                { label: 'Ping com DF e tamanho (MTU)', next: 'mtu' },
                { label: 'Trocar senha do usuário', next: 'bad1' },
                { label: 'Reinstalar o servidor', next: 'bad2' },
              ],
            },
            {
              id: 'bad1',
              title: 'Consequência',
              text: 'Senha não explica travar no meio da transferência. O sintoma grita MTU/perda.',
              choices: [{ label: 'Voltar', next: 'start' }],
            },
            {
              id: 'bad2',
              title: 'Consequência',
              text: 'Reinstalar sem evidência é caro e lento. Primeiro prove onde quebra (rede x servidor).',
              choices: [{ label: 'Voltar', next: 'start' }],
            },
            {
              id: 'mtu',
              title: 'Evidência',
              text: 'Ping com DF falha acima de certo tamanho. O que você conclui?',
              choices: [
                { label: 'MTU efetiva menor no caminho (túnel/MPLS/PPPoE). Ajustar MSS/permitir ICMP.', next: 'good' },
                { label: 'Chave SSH inválida', next: 'bad3' },
              ],
            },
            {
              id: 'bad3',
              title: 'Consequência',
              text: 'Chave inválida impediria autenticação, não travaria durante envio de dados.',
              choices: [{ label: 'Voltar', next: 'mtu' }],
            },
            {
              id: 'good',
              title: 'Fechamento',
              text: 'Após ajuste de MSS/MTU (ou correção do caminho), transferências grandes passam estáveis. Você documenta o limite encontrado.',
              choices: [{ label: 'Concluir', next: 'good' }],
            },
          ];
          return (
            <div className="space-y-4">
              <ScenarioSim nodes={nodes} />
              <Callout title="Lição">
                “Arquivo grande falha” é um padrão clássico de MTU/MSS/ICMP. Diagnóstico por etapa evita horas perdidas.
              </Callout>
            </div>
          );
        },
      },
      {
        id: 'videos',
        title: '8) Vídeos recomendados (curadoria)',
        summary: 'Reforço visual para fixar conceitos.',
        render: () => (
          <div className="space-y-3">
            <P>
              Para treinamento interno, vídeos ajudam a fixar fluxo mental. Use como reforço, não como base.
            </P>
            <UL
              items={[
                <A key="ssh" href="https://www.youtube.com/results?search_query=ssh+handshake+explained">
                  SSH handshake explicado (busca)
                </A>,
                <A key="sftp" href="https://www.youtube.com/results?search_query=sftp+vs+ftp">
                  SFTP vs FTP (busca)
                </A>,
                <A key="mtu" href="https://www.youtube.com/results?search_query=path+mtu+discovery+mss+clamp">
                  Path MTU Discovery / MSS clamp (busca)
                </A>,
              ]}
            />
          </div>
        ),
      },
    ],
  }
];
