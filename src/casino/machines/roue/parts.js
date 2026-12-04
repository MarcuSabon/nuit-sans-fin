// Les parts de la roue et la visite guidée (fonctions pures, sans React).
// Repli heuristique de l'IA, dans l'esprit de src/ia : la roue grandit les thèmes aimés
// (questions réussies), la visite privilégie les souvenirs jamais vus (poidsDeDecouverte).
import { poidsDeDecouverte } from '../../../ia/index.js'

export const AGRANDISSEMENT_MAX = 2 // une part peut gagner jusqu'à 2 unités (3 fois sa taille)

/** [{ categorie, poids, part }] : une part par catégorie présente au musée ; part en 0..1. */
export function partsDeLaRoue(inventions, categories, decouvertes = {}) {
  const presentes = Object.keys(categories).filter((c) =>
    inventions.some((inv) => inv.categorie === c),
  )
  const parts = presentes.map((categorie) => {
    const reussites = inventions.filter(
      (inv) => inv.categorie === categorie && decouvertes[inv.id]?.reussi > 0,
    ).length
    return { categorie, poids: 1 + Math.min(AGRANDISSEMENT_MAX, reussites) }
  })
  const total = parts.reduce((s, p) => s + p.poids, 0)
  return parts.map((p) => ({ ...p, part: p.poids / total }))
}

/** Index de la part tirée (proportionnellement aux parts). */
export function tirerPart(parts, hasard = Math.random) {
  let reste = hasard()
  for (let i = 0; i < parts.length; i += 1) {
    reste -= parts[i].part
    if (reste < 0) return i
  }
  return parts.length - 1
}

/** Jusqu'à n inventions distinctes du thème, les jamais vues d'abord (tirage pondéré). */
export function visiteGuidee(inventions, categorie, decouvertes = {}, n = 3, hasard = Math.random) {
  const poids = poidsDeDecouverte(decouvertes)
  const restants = inventions.filter((inv) => inv.categorie === categorie)
  const visite = []
  while (visite.length < n && restants.length) {
    let reste = hasard() * restants.reduce((s, inv) => s + (poids.get(inv.id) ?? 1), 0)
    let i = 0
    for (; i < restants.length - 1; i += 1) {
      reste -= poids.get(restants[i].id) ?? 1
      if (reste <= 0) break
    }
    visite.push(restants[i].id)
    restants.splice(i, 1)
  }
  return visite
}
