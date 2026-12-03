// Coupe du tunnel sous la mer : la mer, la craie, et les deux tunneliers qui se rapprochent.
// Purement visuelle (aria-hidden) : Jonction affiche le même état en texte.
export const SEGMENTS = 12

const X_FR = 30
const X_UK = 330
const PAS = (X_UK - X_FR) / SEGMENTS
const Y = 78

function Tunnelier({ x, sens }) {
  return (
    <g transform={`translate(${x} ${Y})`}>
      <circle
        r="12"
        fill="var(--traversee-train)"
        stroke="var(--traversee-tunnel)"
        strokeWidth="2"
      />
      {/* Dents de la roue de coupe, tournées vers l'avant */}
      {[-8, 0, 8].map((dy) => (
        <rect
          key={dy}
          x={sens > 0 ? 10 : -14}
          y={dy - 2}
          width="4"
          height="4"
          fill="var(--traversee-tunnel)"
        />
      ))}
    </g>
  )
}

export default function CoupeTunnel({ fr, uk }) {
  const teteFr = X_FR + Math.min(fr, SEGMENTS) * PAS
  const teteUk = X_UK - Math.min(uk, SEGMENTS) * PAS
  return (
    <svg className="coupe-tunnel" viewBox="0 0 360 120" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="360" height="120" fill="var(--traversee-craie)" />
      <rect x="30" y="0" width="300" height="44" fill="var(--traversee-mer)" />
      <rect x="0" y="0" width="30" height="120" fill="var(--traversee-terre)" />
      <rect x="330" y="0" width="30" height="120" fill="var(--traversee-terre)" />
      {/* Repères des 12 segments */}
      {Array.from({ length: SEGMENTS - 1 }, (_, i) => (
        <line
          key={i}
          x1={X_FR + (i + 1) * PAS}
          y1={Y + 14}
          x2={X_FR + (i + 1) * PAS}
          y2={Y + 20}
          stroke="var(--traversee-tunnel)"
          strokeWidth="1.5"
        />
      ))}
      {/* Galeries déjà creusées */}
      <rect
        x={X_FR - 30}
        y={Y - 9}
        width={teteFr - X_FR + 30}
        height="18"
        fill="var(--traversee-tunnel)"
      />
      <rect
        x={teteUk}
        y={Y - 9}
        width={X_UK + 30 - teteUk}
        height="18"
        fill="var(--traversee-tunnel)"
      />
      <Tunnelier x={teteFr} sens={1} />
      <Tunnelier x={teteUk} sens={-1} />
      <text x="15" y="24" textAnchor="middle" className="coupe-tunnel-texte">
        🇫🇷
      </text>
      <text x="345" y="24" textAnchor="middle" className="coupe-tunnel-texte">
        🇬🇧
      </text>
    </svg>
  )
}
