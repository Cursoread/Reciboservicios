/**
 * Gráfico de barras simple hecho a mano con SVG (sin librerías externas
 * como recharts, para no depender de paquetes pesados). Recibe una lista
 * de { etiqueta, valor } y dibuja una barra por cada uno.
 */
export default function GraficoBarras({ datos, formatoValor = (v) => v, alto = 220, color = "#2563eb" }) {
  const max = Math.max(1, ...datos.map((d) => d.valor));
  const anchoBarra = 56;
  const espacio = 24;
  const ancho = datos.length * (anchoBarra + espacio) + espacio;
  const altoDisponible = alto - 50;

  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} className="w-full" style={{ maxWidth: ancho }}>
      <line x1="0" y1={alto - 30} x2={ancho} y2={alto - 30} stroke="currentColor" strokeOpacity="0.2" />
      {datos.map((d, i) => {
        const h = max > 0 ? (d.valor / max) * altoDisponible : 0;
        const x = espacio + i * (anchoBarra + espacio);
        const y = alto - 30 - h;
        return (
          <g key={d.etiqueta}>
            <rect x={x} y={y} width={anchoBarra} height={h} rx="6" fill={color} />
            <text x={x + anchoBarra / 2} y={y - 8} textAnchor="middle" fontSize="12" fill="currentColor">
              {formatoValor(d.valor)}
            </text>
            <text x={x + anchoBarra / 2} y={alto - 10} textAnchor="middle" fontSize="12" fill="currentColor">
              {d.etiqueta}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
