// Où en est la navette, relu toutes les 500 ms pendant une traversée (pour l'écran
// d'information et le mouvement du train) :
// { active, tunnel, remous, trajet, depart, arrivee, fraction, enEscale, min, dernier }
// dernier : id du dernier événement du scénario (pour l'écran d'information).
import { useEffect, useState } from 'react'
import { ecoule, useTraversee } from '../moteur'
import { DUREE_REELLE_MIN, position, TRAJETS, VITESSES } from '../scenario'

export function useTrajet() {
  const traversee = useTraversee()
  const [maintenant, setMaintenant] = useState(Date.now)
  useEffect(() => {
    if (!traversee.active) return undefined
    const minuterie = setInterval(() => setMaintenant(Date.now()), 500)
    return () => clearInterval(minuterie)
  }, [traversee.active])

  const { active, tunnel, remous, journal } = traversee
  const dernier = journal.at(-1)?.id ?? null
  if (!active) {
    return {
      active,
      tunnel,
      remous,
      dernier,
      trajet: 'aller',
      ...TRAJETS.aller,
      fraction: 0,
      enEscale: false,
      min: 35,
    }
  }
  const pos = position(
    traversee.parcours,
    traversee.vitesse,
    ecoule(traversee, Math.max(maintenant, traversee.majLe ?? 0)),
  )
  const min = Math.max(
    0,
    Math.ceil((pos.restantMs / VITESSES[traversee.vitesse].trajet) * DUREE_REELLE_MIN),
  )
  return { active, tunnel, remous, dernier, ...pos, ...TRAJETS[pos.trajet], min }
}
