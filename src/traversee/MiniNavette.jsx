// Mini-navette, sous la mini-carte du casino : une bande fine « Coquelles 🇫🇷 ─── 🇬🇧
// Folkestone », la mer au-dessus du tunnel et un petit train qui avance avec la traversée.
// Visible seulement pendant une traversée. Le dessin est aria-hidden ; une phrase cachée dit
// où en est la navette (sans aria-live : elle n'interrompt pas le visiteur).
import { useEffect, useState } from 'react'
import { useTraduction } from '../i18n/useTraduction'
import { useAleatoires } from './aleatoires'
import { ecoule, useTraversee } from './moteur'
import { DUREE_REELLE_MIN, FRONTIERE, position, TRAJETS, VITESSES } from './scenario'
import { TEXTES_TRAVERSEE } from './textes'

// Repères du dessin (viewBox 160 × 34) : le train va de DEBUT à FIN.
const DEBUT = 12
const FIN = 148
const COTE = 26 // fin des terres, début de la mer de chaque côté
const xDe = (fraction) => DEBUT + fraction * (FIN - DEBUT)

function etape(fraction) {
  if (fraction <= 0.05) return 'depart'
  if (fraction >= 0.95) return 'arrivee'
  if (Math.abs(fraction - 0.5) < 0.12) return 'milieu'
  return fraction < 0.5 ? 'debut' : 'fin'
}

export default function MiniNavette() {
  const traversee = useTraversee()
  const { poissonsJusqua } = useAleatoires()
  const { t } = useTraduction(TEXTES_TRAVERSEE)
  const [maintenant, setMaintenant] = useState(Date.now)

  useEffect(() => {
    if (!traversee.active) return undefined
    const minuterie = setInterval(() => setMaintenant(Date.now()), 1000)
    return () => clearInterval(minuterie)
  }, [traversee.active])

  if (!traversee.active) return null

  const pos = position(
    traversee.parcours,
    traversee.vitesse,
    // Après un saut d'événement, l'heure de la mise à jour est plus récente que le tic.
    ecoule(traversee, Math.max(maintenant, traversee.majLe ?? 0)),
  )
  const { depart, arrivee } = TRAJETS[pos.trajet]
  const versLaDroite = pos.trajet === 'aller'
  const avance = versLaDroite ? pos.fraction : 1 - pos.fraction
  const min = Math.max(
    1,
    Math.ceil((pos.restantMs / VITESSES[traversee.vitesse].trajet) * DUREE_REELLE_MIN),
  )
  const gare = (g) => t(`gare.${g}`)
  const arrive = pos.fraction >= 1 && !pos.enEscale
  const phrase = pos.enEscale
    ? t('navette.escale', { gare: gare(arrivee), min })
    : arrive
      ? t('navette.arrivee', { gare: gare(arrivee) })
      : t(`navette.${etape(pos.fraction)}`, { depart: gare(depart), arrivee: gare(arrivee), min })
  const poissons = poissonsJusqua > maintenant
  const xFrontiere = xDe(versLaDroite ? FRONTIERE : 1 - FRONTIERE)

  return (
    <div className="mini-navette">
      <svg viewBox="0 0 160 34" aria-hidden="true" focusable="false">
        {/* Mer, terres de chaque côté, tunnel en pointillés et frontière au milieu */}
        <rect className="mn-mer" x={COTE} y="0" width={160 - 2 * COTE} height="20" />
        <path
          className="mn-vagues"
          d="M26 4 q5 -3 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0"
        />
        <rect className="mn-terre" x="0" y="12" width={COTE} height="22" />
        <rect className="mn-terre" x={160 - COTE} y="12" width={COTE} height="22" />
        <rect className="mn-craie" x={COTE} y="20" width={160 - 2 * COTE} height="14" />
        <line className="mn-tunnel" x1={DEBUT} y1="26" x2={FIN} y2="26" />
        <line className="mn-frontiere" x1={xFrontiere} y1="20" x2={xFrontiere} y2="34" />
        {poissons && (
          <g className="mn-poissons">
            <text x="30" y="11">
              🐟
            </text>
            <text x="48" y="17">
              🐠
            </text>
            <text x="64" y="9">
              🐟
            </text>
          </g>
        )}
        {/* Le train : wagons arrondis et fenêtres, tourné dans le sens de la marche */}
        <g
          className="mn-train"
          style={{ transform: `translateX(${xDe(avance)}px) scaleX(${versLaDroite ? 1 : -1})` }}
        >
          <rect className="mn-wagon" x="-11" y="22" width="20" height="8" rx="3" />
          <path className="mn-nez" d="M9 22 h1 q4 0 4 4 v4 h-5 z" />
          <rect className="mn-fenetre" x="-8" y="24" width="3" height="2.5" rx="0.6" />
          <rect className="mn-fenetre" x="-3" y="24" width="3" height="2.5" rx="0.6" />
          <rect className="mn-fenetre" x="2" y="24" width="3" height="2.5" rx="0.6" />
        </g>
      </svg>
      <p className="mini-navette-gares" aria-hidden="true">
        <span>
          <span className="mini-navette-nom">{gare('coquelles')} </span>🇫🇷
        </span>
        <span>
          🇬🇧<span className="mini-navette-nom"> {gare('folkestone')}</span>
        </span>
      </p>
      <p className="visually-hidden">{phrase}</p>
    </div>
  )
}
