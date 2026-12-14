interface RadarAxisDatum {
  label: string
  score: number // 1 → 5
}

interface RadarChartProps {
  axes: RadarAxisDatum[]
  maxScore?: number
  className?: string
}

const VIEW = 400
const CX = VIEW / 2
const CY = VIEW / 2 + 8
const RADIUS = 118
const LABEL_GAP = 30

function pointAt(radius: number, angle: number): [number, number] {
  return [CX + radius * Math.cos(angle), CY + radius * Math.sin(angle)]
}

function frScore(score: number): string {
  return `${score}`.replace('.', ',')
}

function polygonPoints(axes: RadarAxisDatum[], maxScore: number): string {
  return axes
    .map((axis, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / axes.length
      const [x, y] = pointAt((RADIUS * axis.score) / maxScore, angle)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function RadarChart({
  axes,
  maxScore = 5,
  className,
}: RadarChartProps) {
  const levels = Array.from({ length: maxScore }, (_, index) => index + 1)
  const angles = axes.map(
    (_, index) => -Math.PI / 2 + (index * 2 * Math.PI) / axes.length,
  )
  const ariaLabel = `Radar de scoring — ${axes
    .map((axis) => `${axis.label} : ${axis.score} sur ${maxScore}`)
    .join(' · ')}`

  return (
    <svg
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      role="img"
      aria-label={ariaLabel}
      className={className}
    >
      <title>{ariaLabel}</title>

      {/* Anneaux de graduation 1 → 5 */}
      {levels.map((level) => (
        <polygon
          key={`ring-${level}`}
          points={(() => {
            const radius = (RADIUS * level) / maxScore
            return axes
              .map((_, index) => {
                const [x, y] = pointAt(radius, angles[index])
                return `${x.toFixed(1)},${y.toFixed(1)}`
              })
              .join(' ')
          })()}
          fill={level === maxScore ? '#f8fafc' : 'none'}
          stroke={level === maxScore ? '#e2e8f0' : '#eef2f7'}
          strokeWidth="1"
        />
      ))}

      {/* Graduations numériques sur la verticale haute */}
      {levels.map((level) => (
        <text
          key={`tick-${level}`}
          x={CX + 5}
          y={CY - (RADIUS * level) / maxScore + 3}
          fontSize="8"
          fill="#94a3b8"
          className="font-mono"
        >
          {level}
        </text>
      ))}

      {/* Spokes centraux */}
      {angles.map((angle, index) => {
        const [x, y] = pointAt(RADIUS, angle)
        return (
          <line
            key={`spoke-${index}`}
            x1={CX}
            y1={CY}
            x2={x}
            y2={y}
            stroke="#e2e8f0"
            strokeWidth="1"
          />
        )
      })}

      {/* Polygone de score */}
      <polygon
        points={polygonPoints(axes, maxScore)}
        fill="#06b6d4"
        fillOpacity="0.16"
        stroke="#0891b2"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Sommets + libellés */}
      {axes.map((axis, index) => {
        const angle = angles[index]
        const [vx, vy] = pointAt((RADIUS * axis.score) / maxScore, angle)
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        const [lx, lyRaw] = pointAt(RADIUS + LABEL_GAP, angle)
        const anchor =
          Math.abs(cos) < 0.3 ? 'middle' : cos > 0 ? 'start' : 'end'
        // Ajuste la distance verticale selon la position (haut / bas / côtés)
        const ly = sin < -0.3 ? lyRaw - 8 : sin > 0.3 ? lyRaw + 10 : lyRaw
        return (
          <g key={axis.label}>
            <circle cx={vx} cy={vy} r="4" fill="#ffffff" stroke="#0891b2" strokeWidth="2">
              <title>{`${axis.label} · ${frScore(axis.score)}/5`}</title>
            </circle>
            <text
              x={lx}
              y={ly}
              textAnchor={anchor}
              fontSize="11"
              fontWeight="600"
              fill="#475569"
            >
              {axis.label}
            </text>
            <text
              x={lx}
              y={ly + 13}
              textAnchor={anchor}
              fontSize="9.5"
              fill="#0e7490"
              className="font-mono"
            >
              {`${frScore(axis.score)}/5`}
            </text>
          </g>
        )
      })}
    </svg>
  )
}