import { CATEGORIES, INVENTIONS, getInvention } from '../../../data/inventions.js'
import { poidsDeDecouverte, tirerInventions } from '../../../ia/index.js'

export function probabilitesThemes(decouvertes = {}) {
  const poids = poidsDeDecouverte(decouvertes)
  const total = [...poids.values()].reduce((somme, valeur) => somme + valeur, 0)
  return Object.keys(CATEGORIES)
    .map((id) => {
      const valeur = INVENTIONS.filter((inv) => inv.categorie === id).reduce(
        (somme, inv) => somme + poids.get(inv.id),
        0,
      )
      return { id, poids: valeur, total, probabilite: valeur / total }
    })
    .filter((theme) => theme.poids > 0)
}

export function tirerVisite(decouvertes = {}, hasard = Math.random) {
  const themes = probabilitesThemes(decouvertes)
  let reste = hasard()
  const theme =
    themes.find((item) => {
      reste -= item.probabilite
      return reste < 0
    }) ?? themes.at(-1)
  const tous = tirerInventions(INVENTIONS.length, decouvertes, hasard)
  const lies = tous.filter((id) => getInvention(id).categorie === theme.id)
  const autres = tous.filter((id) => getInvention(id).categorie !== theme.id)
  return { theme: theme.id, ids: [...lies, ...autres].slice(0, 3) }
}
