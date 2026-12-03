// Probabilités EXACTES d'obtenir une paire ou un brelan de catégories, pour un tirage de
// 3 inventions distinctes proportionnel aux poids (même modèle que tirerInventions de src/ia).
// On énumère tous les tirages possibles : 25 inventions → 13 800 cas, calcul instantané.
import { getInvention } from '../../../data/inventions'

export function probabilitesJackpot(poids) {
  const items = [...poids.entries()].map(([id, p]) => ({ cat: getInvention(id).categorie, p }))
  const total = items.reduce((s, x) => s + x.p, 0)
  let paire = 0
  let brelan = 0

  items.forEach((a, i) => {
    items.forEach((b, j) => {
      if (j === i) return
      items.forEach((c, k) => {
        if (k === i || k === j) return
        const proba = (a.p / total) * (b.p / (total - a.p)) * (c.p / (total - a.p - b.p))
        if (a.cat === b.cat && b.cat === c.cat) brelan += proba
        else if (a.cat === b.cat || b.cat === c.cat || a.cat === c.cat) paire += proba
      })
    })
  })

  return { paire, brelan }
}
