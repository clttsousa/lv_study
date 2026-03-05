'use client';

import { useMemo, useState } from 'react';

type Step = {
  id: string;
  title: string;
  detail: string;
  tip: string;
};

const STEPS: Step[] = [
  {
    id: 'tcp',
    title: '1) TCP (porta 22) — conexão',
    detail: 'Cliente abre conexão TCP com o servidor (SYN/SYN-ACK/ACK). Sem isso, nem existe SSH/SFTP.',
    tip: 'Se falha aqui: rota, firewall, NAT, porta, ACL, reachability.',
  },
  {
    id: 'kex',
    title: '2) SSH Key Exchange (KEX)',
    detail: 'Troca de chaves e negociação de criptografia. Define como a sessão será protegida.',
    tip: 'Falhas: algoritmos incompatíveis, versões antigas, inspeção/mitm de firewall, CPU alta.',
  },
  {
    id: 'auth',
    title: '3) Autenticação',
    detail: 'Senha, chave pública, MFA, ou outros métodos. Só depois o servidor libera o canal.',
    tip: 'Falhas: permissão de chave, pasta .ssh, rights, usuário bloqueado, PAM/LDAP.',
  },
  {
    id: 'subsystem',
    title: '4) Subsystem SFTP',
    detail: 'Dentro do SSH, abre o subsystem SFTP (não é FTP). A partir daqui começam comandos de arquivo.',
    tip: 'Falhas: sftp-server ausente, Match/AllowUsers, chroot mal configurado.',
  },
  {
    id: 'transfer',
    title: '5) Transferência de dados',
    detail: 'Envio/recebimento de blocos. Performance depende de latência, janela TCP, MTU/MSS, disco e criptografia.',
    tip: 'Falhas típicas: arquivo grande trava (MTU/MSS), timeout, disco cheio, quota, packet loss.',
  },
];

export function InteractiveSftpHandshake() {
  const [step, setStep] = useState<string>('tcp');
  const cur = useMemo(() => STEPS.find(s => s.id === step)!, [step]);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-sm font-medium text-text">SFTP por dentro — sequência (interativa)</div>
      <div className="text-xs text-muted">Clique nas etapas para entender onde quebram os problemas do dia a dia.</div>

      <div className="mt-4 flex flex-col gap-2">
        {STEPS.map(s => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStep(s.id)}
            className={[
              'text-left rounded-lg border px-3 py-2 text-xs',
              s.id === step ? 'border-text bg-muted/20' : 'border-border hover:bg-muted/10 text-muted',
            ].join(' ')}
          >
            <div className={s.id === step ? 'font-medium text-text' : 'font-medium'}>{s.title}</div>
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-border bg-muted/10 p-3">
        <div className="text-xs font-medium text-text">{cur.title}</div>
        <div className="mt-2 text-xs text-muted">{cur.detail}</div>
        <div className="mt-3 text-xs">
          <span className="font-medium text-text">Dica de troubleshooting:</span> <span className="text-muted">{cur.tip}</span>
        </div>
      </div>
    </div>
  );
}
