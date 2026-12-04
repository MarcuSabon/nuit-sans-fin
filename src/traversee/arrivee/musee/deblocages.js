// Souvenirs du futur débloqués dans le wagon-musée : les vitrines des inventions imaginées
// (2027–2046, fiction) restent floues tant que le visiteur ne les a pas débloquées avec ses
// jetons (gagnés en apprenant aux machines du casino). Gardé dans le navigateur.
// Les réussites réelles (2006–2026) sont toujours visibles.
// Prix croissant : le premier souvenir coûte PRIX_DEPART jetons, chaque suivant un de plus.
import { useSyncExternalStore } from 'react'
import { ecrireJSON, lireJSON } from '../../../lib/stockageLocal'
import { EXPOSITION } from '../plan'

const CLE = 'casino-inventions:musee-debloques:v1'
export const PRIX_DEPART = 2
// Les souvenirs du futur exposés dans le wagon-musée : ce qu'il y a à débloquer.
export const A_DEBLOQUER = EXPOSITION.filter(({ inv }) => inv.fiction).map(({ inv }) => inv.id)

const lus = lireJSON(CLE, [])
let debloques = new Set(Array.isArray(lus) ? lus : [])
const abonnes = new Set()

/** Vrai si la vitrine de cette invention est encore verrouillée. */
export const estVerrouillee = (inv) => Boolean(inv?.fiction) && !debloques.has(inv.id)

export function debloquer(id) {
  if (debloques.has(id)) return
  debloques = new Set([...debloques, id])
  ecrireJSON(CLE, [...debloques])
  abonnes.forEach((f) => f())
}

/** Combien de souvenirs exposés sont déjà débloqués. */
export const nbDebloques = () => A_DEBLOQUER.filter((id) => debloques.has(id)).length

/** Prix du prochain déblocage (il augmente d'un jeton à chaque souvenir débloqué). */
export const prixSuivant = () => PRIX_DEPART + nbDebloques()

/** Vrai quand tous les souvenirs du futur exposés sont débloqués. */
export const toutDebloque = () => nbDebloques() === A_DEBLOQUER.length

function abonner(f) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

/** L'ensemble des souvenirs débloqués (change d'identité à chaque déblocage). */
export function useDebloques() {
  return useSyncExternalStore(abonner, () => debloques)
}
