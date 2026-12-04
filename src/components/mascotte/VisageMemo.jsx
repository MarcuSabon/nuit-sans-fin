export default function VisageMemo({ expression = 'accueil' }) {
  return (
    <svg viewBox="0 0 160 160" className={`memo-visage memo-${expression}`} aria-hidden="true">
      {/* Halo lumineux de fée */}
      <circle className="memo-halo" cx="80" cy="84" r="64" />
      {/* Ailes de fée façon Navi (gauche et droite, haute et basse) */}
      <g className="memo-ailes">
        <path d="M46 72 L10 30 L8 68 L36 86 Z" />
        <path d="M44 90 L18 112 L34 128 L48 104 Z" />
        <path d="M114 72 L150 30 L152 68 L124 86 Z" />
        <path d="M116 90 L142 112 L126 128 L112 104 Z" />
      </g>
      {/* Corps : petit mur en briques */}
      <rect className="memo-mur" x="44" y="42" width="72" height="84" rx="8" />
      {/* Joints de briques */}
      <path
        className="memo-joints"
        d="M44 63h72M44 84h72M44 105h72M68 42v21M92 42v21M56 63v21M104 63v21M80 84v21M64 105v21M96 105v21"
      />
      {/* Visage expressif */}
      <g className="memo-traits">
        {expression === 'encouragement' ? (
          <path d="M58 76q8-12 16 0m12 0q8-12 16 0" />
        ) : (
          <>
            <circle cx="66" cy="74" r="4" />
            <circle cx="94" cy="74" r="4" />
          </>
        )}
        {expression === 'reflexion' ? (
          <>
            <path d="m58 60 16-4" />
            <ellipse cx="80" cy="100" rx="6" ry="8" />
          </>
        ) : (
          <path d="M64 95q16 20 32 0z" />
        )}
      </g>
    </svg>
  )
}
