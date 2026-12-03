// Composante IA : API stable utilisée par les machines (AGENTS.md §5 et §7).
//
// Implémentation actuelle = REPLI HEURISTIQUE, sans modèle : il privilégie les inventions
// jamais vues ou ratées. Le rôle « ia » la remplace par un vrai modèle (embeddings…)
// SANS changer ces signatures, et garde ce repli si le modèle n'est pas chargé.
import { INVENTIONS } from '../data/inventions.js'

export const POIDS = { jamaisVue: 3, aRevoir: 2, connue: 1 }

// Poids de chaque invention selon la progression : Map id → poids.
export function poidsDeDecouverte(decouvertes = {}) {
  return new Map(
    INVENTIONS.map(({ id }) => {
      const d = decouvertes[id]
      if (!d) return [id, POIDS.jamaisVue]
      return [id, d.rate > d.reussi ? POIDS.aRevoir : POIDS.connue]
    }),
  )
}

// Tire n inventions DISTINCTES, proportionnellement à leurs poids. Renvoie leurs id.
export function tirerInventions(n, decouvertes = {}, hasard = Math.random) {
  const restants = poidsDeDecouverte(decouvertes)
  const tirage = []
  while (tirage.length < n && restants.size > 0) {
    let reste = hasard() * [...restants.values()].reduce((s, p) => s + p, 0)
    let choisi = null
    for (const [id, poids] of restants) {
      choisi = id
      reste -= poids
      if (reste <= 0) break
    }
    tirage.push(choisi)
    restants.delete(choisi)
  }
  return tirage
}

// Phrase affichée au visiteur : l'IA dit ce qu'elle fait (transparence).
// langue : 'fr' (par défaut) ou 'en'.
export function expliquerSelection(langue = 'fr') {
  if (langue === 'en') {
    return `Selection adapted to your progress: inventions you have never seen are ${POIDS.jamaisVue} times more likely to come up, the ones you missed ${POIDS.aRevoir} times more.`
  }
  return `Sélection adaptée à ta progression : les inventions jamais vues ont ${POIDS.jamaisVue} fois plus de chances de sortir, celles que tu as ratées ${POIDS.aRevoir} fois plus.`
}
