/* Graphiques du Portail Client — SVG purs, aplats pleins, sans dégradé (règle projet).
   Couleurs passées via les tokens CSS (--electric, --violet, --warning, --muted). */

type SparklineProps = {
  points: number[];
  color?: string;
  className?: string;
};

export function Sparkline({ points, color = "var(--electric)", className = "" }: SparklineProps) {
  const width = 120;
  const height = 36;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const step = width / (points.length - 1);
  const path = points
    .map((value, index) => {
      const x = index * step;
      const y = height - 3 - ((value - min) / range) * (height - 6);
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden="true" focusable="false">
      <path d={path} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle
        cx={width}
        cy={height - 3 - ((points[points.length - 1] - min) / range) * (height - 6)}
        r={2.5}
        fill={color}
      />
    </svg>
  );
}

type StackedBarsProps = {
  labels: string[];
  series: { name: string; color: string; values: number[] }[];
  className?: string;
};

export function StackedBars({ labels, series, className = "" }: StackedBarsProps) {
  const width = 320;
  const height = 150;
  const paddingX = 8;
  const paddingY = 10;
  const plotHeight = height - paddingY * 2;
  const totals = labels.map((_, i) => series.reduce((sum, s) => sum + s.values[i], 0));
  const max = Math.max(...totals) || 1;
  const slotWidth = (width - paddingX * 2) / labels.length;
  const barWidth = Math.min(28, slotWidth * 0.52);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} role="img" aria-label="Exécutions d'agents par semaine">
      {labels.map((label, i) => {
        const x = paddingX + i * slotWidth + (slotWidth - barWidth) / 2;
        let cursorY = height - paddingY;
        return (
          <g key={label}>
            {series.map((s) => {
              const barHeight = (s.values[i] / max) * plotHeight;
              cursorY -= barHeight;
              return (
                <rect
                  key={s.name}
                  x={x}
                  y={cursorY}
                  width={barWidth}
                  height={Math.max(barHeight, 1.5)}
                  fill={s.color}
                  rx={3}
                >
                  <title>{`${label} — ${s.name} : ${s.values[i]}`}</title>
                </rect>
              );
            })}
            <text x={x + barWidth / 2} y={height - 1} textAnchor="middle" fontSize="8.5" fill="var(--muted)">
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

type DonutProps = {
  segments: { label: string; value: number; color: string }[];
  className?: string;
};

export function Donut({ segments, className = "" }: DonutProps) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <svg viewBox="0 0 140 140" className={className} role="img" aria-label="Répartition des exécutions par statut">
      <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--surface-alt)" strokeWidth="14" />
      {segments.map((segment) => {
        const length = (segment.value / total) * circumference;
        const dash = `${length} ${circumference - length}`;
        const rotation = (offset / circumference) * 360 - 90;
        offset += length;
        return (
          <circle
            key={segment.label}
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth="14"
            strokeDasharray={dash}
            strokeLinecap="butt"
            transform={`rotate(${rotation} 70 70)`}
          >
            <title>{`${segment.label} : ${segment.value} %`}</title>
          </circle>
        );
      })}
      <text x="70" y="66" textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--foreground)">
        1 284
      </text>
      <text x="70" y="82" textAnchor="middle" fontSize="9" fill="var(--muted)">
        exécutions
      </text>
    </svg>
  );
}
