/**
 * Gráfico de barras agrupadas (sin librerías externas) para comparar el
 * monto de cada servicio mes a mes. Recibe:
 *   datos: [{ etiqueta: "Julio 2026", valores: { AGUA: 450000, LUZ: 780000, GAS: 260000 } }, ...]
 *   servicios: ["AGUA", "LUZ", "GAS"]  (el orden y los colores de las barras)
 */
const COLORES_SERVICIO = {
  AGUA: "#06b6d4", // cian
  LUZ: "#3b82f6", // azul
  GAS: "#f59e0b", // ámbar
};
const COLOR_DEFECTO = "#94a3b8"; // gris (servicio desconocido)

export default function GraficoConsumos({ datos, servicios, formatoValor = (v) => v, alto = 240 }) {
  if (!datos || datos.length === 0) return null;

  const anchoBarra = 16;
  const espacioBarras = 4;
  const espacioGrupo = 32;
  const anchoGrupo = servicios.length * anchoBarra + (servicios.length - 1) * espacioBarras;
  const ancho = datos.length * (anchoGrupo + espacioGrupo) + espacioGrupo;
  const altoDisponible = alto - 55;
  const max = Math.max(1, ...datos.flatMap((d) => servicios.map((s) => d.valores[s] || 0)));

  return (
    <div>
      <svg viewBox={`0 0 ${ancho} ${alto}`} className="w-full" style={{ maxWidth: ancho }}>
        <line x1="0" y1={alto - 35} x2={ancho} y2={alto - 35} stroke="currentColor" strokeOpacity="0.2" />
        {datos.map((d, gi) => {
          const groupX = espacioGrupo + gi * (anchoGrupo + espacioGrupo);
          return (
            <g key={d.etiqueta}>
              {servicios.map((s, si) => {
                const valor = d.valores[s] || 0;
                const h = max > 0 ? (valor / max) * altoDisponible : 0;
                const x = groupX + si * (anchoBarra + espacioBarras);
                const y = alto - 35 - h;
                return <rect key={s} x={x} y={y} width={anchoBarra} height={h} rx="3" fill={COLORES_SERVICIO[s] || COLOR_DEFECTO} />;
              })}
              <text x={groupX + anchoGrupo / 2} y={alto - 15} textAnchor="middle" fontSize="11" fill="currentColor">
                {d.etiqueta}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-3 flex flex-wrap gap-4 text-xs">
        {servicios.map((s) => (
          <span key={s} className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: COLORES_SERVICIO[s] || COLOR_DEFECTO }}></span>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}
