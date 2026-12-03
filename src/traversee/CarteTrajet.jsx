// Mini-carte en coupe de la traversée : Coquelles (France) à gauche, Folkestone (Royaume-Uni)
// à droite, la mer, la craie, le tunnel, la frontière et le train qui avance.
// Purement décorative (aria-hidden) : le bandeau donne la même information en texte.
import { FRONTIERE } from './scenario'

const X_DEPART = 24
const X_ARRIVEE = 276
const Y_TUNNEL = 44

export default function CarteTrajet({ trajet, fraction }) {
  const f = Math.min(1, Math.max(0, fraction))
  const x =
    trajet === 'retour'
      ? X_ARRIVEE - f * (X_ARRIVEE - X_DEPART)
      : X_DEPART + f * (X_ARRIVEE - X_DEPART)
  const xFrontiere = X_DEPART + FRONTIERE * (X_ARRIVEE - X_DEPART)

  return (
    <svg
      className="carte-trajet"
      viewBox="0 0 300 64"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Terre côté France et côté Royaume-Uni */}
      <rect x="0" y="16" width="44" height="48" fill="var(--traversee-terre)" />
      <rect x="256" y="16" width="44" height="48" fill="var(--traversee-terre)" />
      {/* La Manche et la craie sous la mer */}
      <rect x="44" y="20" width="212" height="12" fill="var(--traversee-mer)" />
      <rect x="44" y="32" width="212" height="32" fill="var(--traversee-craie)" />
      {/* Tunnel */}
      <line
        x1={X_DEPART}
        y1={Y_TUNNEL}
        x2={X_ARRIVEE}
        y2={Y_TUNNEL}
        stroke="var(--traversee-tunnel)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {/* Frontière */}
      <line
        x1={xFrontiere}
        y1="14"
        x2={xFrontiere}
        y2="60"
        stroke="var(--traversee-frontiere)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <text x="22" y="11" className="carte-trajet-texte" textAnchor="middle">
        🇫🇷
      </text>
      <text x="278" y="11" className="carte-trajet-texte" textAnchor="middle">
        🇬🇧
      </text>
      {/* Le train */}
      <g transform={`translate(${x} ${Y_TUNNEL})`}>
        <rect
          x="-11"
          y="-5"
          width="22"
          height="10"
          rx="3"
          fill="var(--traversee-train)"
          stroke="var(--traversee-tunnel)"
          strokeWidth="1"
        />
      </g>
    </svg>
  )
}
