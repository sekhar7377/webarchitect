// Low tier / no-GPU / reduced-motion fallback: the same monolith drawn as crisp static SVG. No render loop.
// Lives outside the lazily loaded 3D chunk so the low tier never downloads three.js.
export function StaticLayer({ reason }: { reason: string }) {
  return (
    <div className="spatial-host" data-tier="low" data-renderer="static" data-reason={reason}>
      <StaticMonolith />
      <span className="telemetry" role="status">RENDERER: STATIC SVG · TIER: LOW · {reason.toUpperCase()}</span>
    </div>
  );
}

export default function StaticMonolith({ dim = false }: { dim?: boolean }) {
  const lattice: [number, number][] = [];
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (Math.abs(x) + Math.abs(y) <= 3) lattice.push([300 + x * 34 + y * 17, 300 + y * 30]);
  return (
    <svg className={`static-monolith${dim ? " is-dim" : ""}`} viewBox="0 0 600 600" role="img" aria-label="WebArchitect monolith: a translucent human layer around a golden agent lattice">
      <defs>
        <radialGradient id="sm-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" style={{ stopColor: "var(--color-gold)" }} stopOpacity=".28" />
          <stop offset="1" style={{ stopColor: "var(--color-gold)" }} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="300" r="250" fill="url(#sm-glow)" />
      <g fill="none" style={{ stroke: "var(--color-stone)" }} strokeOpacity=".38" strokeWidth="1.2">
        <polygon points="300,70 499,185 499,415 300,530 101,415 101,185" />
        <polygon points="300,120 456,210 456,390 300,480 144,390 144,210" strokeOpacity=".22" />
        <path d="M300 70 L300 530 M101 185 L499 415 M499 185 L101 415" strokeOpacity=".16" />
      </g>
      <g style={{ fill: "var(--color-gold)" }}>
        {lattice.map(([x, y], i) => <rect key={i} x={x - 4} y={y - 4} width="8" height="8" opacity={0.45 + ((i * 37) % 10) / 20} />)}
      </g>
      <polygon points="300,262 334,300 300,338 266,300" style={{ fill: "var(--color-gold-soft)" }} />
    </svg>
  );
}
