/**
 * Fondo decorativo de la pantalla de login: una fila de casas ilustradas
 * (SVG propio, sin fotos externas) que se desplaza en loop continuo de
 * izquierda a derecha, sobre un cielo con degradado. Es puramente
 * decorativo — no necesita ser un Client Component.
 */
const CASAS = [
  { techo: "#ef4444", pared: "#fef3c7", x: 0 },
  { techo: "#2563eb", pared: "#f8fafc", x: 220 },
  { techo: "#16a34a", pared: "#fde68a", x: 440 },
  { techo: "#f59e0b", pared: "#e0f2fe", x: 660 },
  { techo: "#7c3aed", pared: "#fef9c3", x: 880 },
  { techo: "#0891b2", pared: "#fee2e2", x: 1100 },
  { techo: "#dc2626", pared: "#ecfccb", x: 1320 },
];

function Casa({ techo, pared, x, alta }) {
  const h = alta ? 150 : 115;
  const w = 150;
  const y = 260 - h;
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* techo */}
      <polygon points={`-10,60 ${w / 2},0 ${w + 10},60`} fill={techo} />
      {/* cuerpo */}
      <rect x="0" y="60" width={w} height={h - 60} fill={pared} stroke="#00000022" strokeWidth="1" />
      {/* puerta */}
      <rect x={w / 2 - 14} y={h - 46} width="28" height="46" rx="3" fill="#92400e" />
      {/* ventanas */}
      <rect x="18" y="80" width="26" height="26" rx="2" fill="#bae6fd" stroke="#0369a1" strokeWidth="2" />
      <rect x={w - 44} y="80" width="26" height="26" rx="2" fill="#bae6fd" stroke="#0369a1" strokeWidth="2" />
    </g>
  );
}

function Arbol({ x }) {
  return (
    <g transform={`translate(${x}, 190)`}>
      <rect x="-4" y="30" width="8" height="30" fill="#78350f" />
      <circle cx="0" cy="18" r="22" fill="#22c55e" />
      <circle cx="-14" cy="30" r="16" fill="#16a34a" />
      <circle cx="14" cy="30" r="16" fill="#16a34a" />
    </g>
  );
}

function TiraCasas({ idPrefijo }) {
  return (
    <svg viewBox="0 0 1500 260" preserveAspectRatio="xMidYMax slice" className="h-full w-[1500px] flex-none">
      <rect x="0" y="230" width="1500" height="30" fill="#86efac" />
      {CASAS.map((c, i) => (
        <Casa key={`${idPrefijo}-casa-${i}`} techo={c.techo} pared={c.pared} x={c.x} alta={i % 3 === 0} />
      ))}
      <Arbol x={130} />
      <Arbol x={355} />
      <Arbol x={575} />
      <Arbol x={800} />
      <Arbol x={1020} />
      <Arbol x={1245} />
      <Arbol x={1460} />
    </svg>
  );
}

export default function FondoCasas() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 45%, #e0f2fe 75%, #f0fdf4 100%)" }}
      />
      <div className="absolute bottom-0 left-0 flex h-[45%] w-[3000px] animate-[desplazar-casas_38s_linear_infinite]">
        <TiraCasas idPrefijo="a" />
        <TiraCasas idPrefijo="b" />
      </div>
      <div className="absolute inset-0 bg-white/35 dark:bg-slate-950/50" />
    </div>
  );
}
