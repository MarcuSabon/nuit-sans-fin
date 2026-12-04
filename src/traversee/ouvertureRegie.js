// Ouverture du tableau de bord de la traversée, partagée : la fenêtre du réseau (en-tête)
// et le menu Échap l'ouvrent, Layout l'affiche.
import { useSyncExternalStore } from 'react'

let ouverte = false
const abonnes = new Set()

function changer(valeur) {
  if (valeur === ouverte) return
  ouverte = valeur
  abonnes.forEach((f) => f())
}

export const ouvrirRegie = () => changer(true)
export const fermerRegie = () => changer(false)

function abonner(f) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

/** true quand le tableau de bord doit être affiché. */
export function useRegieOuverte() {
  return useSyncExternalStore(abonner, () => ouverte)
}
