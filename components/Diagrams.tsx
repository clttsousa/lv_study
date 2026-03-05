export function StackDiagram() {
  return (
    <svg viewBox="0 0 820 220" width="100%" height="220" role="img" aria-label="Stack telecom: SFP -> IGP -> MPLS -> MP-BGP -> BGP Internet -> SFTP">
      <defs>
        <linearGradient id="g" x1="0" x2="1">
          <stop offset="0" stopColor="hsl(var(--accent))" stopOpacity="0.95" />
          <stop offset="1" stopColor="hsl(var(--accent2))" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      {[
        { x: 16, y: 20, w: 120, t: 'SFP/Óptica' },
        { x: 152, y: 20, w: 120, t: 'IGP (OSPF/IS-IS)' },
        { x: 288, y: 20, w: 120, t: 'MPLS + LDP' },
        { x: 424, y: 20, w: 140, t: 'VRF + MP-BGP' },
        { x: 580, y: 20, w: 120, t: 'BGP Internet' },
        { x: 716, y: 20, w: 88, t: 'SFTP/OPS' }
      ].map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} rx={14} ry={14} width={b.w} height={60} fill="hsl(var(--card) / 0.35)" stroke="hsl(var(--line) / 0.8)" />
          <text x={b.x + b.w / 2} y={b.y + 35} fill="hsl(var(--text) / 0.92)" fontSize="14" fontFamily="system-ui" textAnchor="middle">
            {b.t}
          </text>
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line
            x1={136 + i * 136}
            y1={50}
            x2={152 + i * 136}
            y2={50}
            stroke="url(#g)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <polygon
            points={`${152 + i * 136},50 ${145 + i * 136},45 ${145 + i * 136},55`}
            fill="hsl(var(--accent) / 0.85)"
          />
        </g>
      ))}
      <text x="16" y="130" fill="hsl(var(--muted) / 0.95)" fontSize="13" fontFamily="system-ui">
        Do físico ao serviço: instabilidade em SFP/fibra pode derrubar adjacências IGP, LDP e sessões BGP.
      </text>
      <rect x="16" y="150" rx="14" ry="14" width="788" height="54" fill="hsl(var(--card) / 0.45)" stroke="hsl(var(--line) / 0.8)" />
      <text x="30" y="182" fill="hsl(var(--text) / 0.92)" fontSize="13" fontFamily="system-ui">
        Prática de ISP: Core simples (IGP+MPLS). Serviços/políticas no PE. Borda Internet com filtros + max-prefix + RPKI.
      </text>
    </svg>
  );
}

export function L3vpnLabelStack() {
  return (
    <svg viewBox="0 0 820 260" width="100%" height="260" role="img" aria-label="Pilha de labels em MPLS L3VPN">
      <rect x="16" y="16" width="788" height="228" rx="18" ry="18" fill="hsl(var(--card) / 0.45)" stroke="hsl(var(--line) / 0.8)" />
      <text x="30" y="48" fill="hsl(var(--text) / 0.92)" fontFamily="system-ui" fontSize="16">MPLS L3VPN — pilha típica de 2 labels</text>

      <g>
        <rect x="90" y="92" width="640" height="44" rx="12" fill="hsl(var(--card) / 0.35)" stroke="hsl(var(--line) / 0.8)" />
        <text x="410" y="120" textAnchor="middle" fill="hsl(var(--text) / 0.9)" fontFamily="system-ui" fontSize="14">
          Label externo (transporte): leva até o PE de destino (LSP)
        </text>
      </g>

      <g>
        <rect x="140" y="146" width="540" height="44" rx="12" fill="hsl(var(--card) / 0.35)" stroke="hsl(var(--line) / 0.8)" />
        <text x="410" y="174" textAnchor="middle" fill="hsl(var(--text) / 0.9)" fontFamily="system-ui" fontSize="14">
          Label interno (serviço): indica a VRF/VPN no PE de destino
        </text>
      </g>

      <text x="30" y="220" fill="hsl(var(--muted) / 0.95)" fontFamily="system-ui" fontSize="13">
        O core (P) não precisa conhecer rotas do cliente: ele só troca o label externo. Rotas da VPN via MP-BGP.
      </text>
    </svg>
  );
}
