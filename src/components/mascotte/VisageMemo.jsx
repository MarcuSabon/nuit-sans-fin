export default function VisageMemo({ expression = 'accueil' }) {
  return (
    <svg viewBox="0 0 160 160" className={`memo-visage memo-${expression}`} aria-hidden="true">
      <circle className="memo-bord" cx="80" cy="80" r="70" />
      <circle className="memo-disque" cx="80" cy="80" r="59" />
      <path className="memo-signet" d="M111 12h20v36l-10-8-10 8z" />
      <g className="memo-traits">
        <path d="M74 11v9h12v-9M11 74h9v12h-9M74 149v-9h12v9" />
        {expression === 'encouragement' ? (
          <path d="M49 73q11-17 22 0m18 0q11-17 22 0" />
        ) : (
          <>
            <circle cx="60" cy="70" r="4" />
            <circle cx="100" cy="70" r="4" />
          </>
        )}
        {expression === 'reflexion' ? (
          <>
            <path d="m50 52 20-5" />
            <ellipse cx="80" cy="105" rx="8" ry="10" />
          </>
        ) : (
          <path d="M55 96q25 34 50 0z" />
        )}
      </g>
    </svg>
  )
}
