// Où est le visiteur, et ce qu'on demande au train. Aucun code 3D ici : le casino, le tableau
// à palettes et les annonces peuvent le lire sans rien télécharger.
//  - dansLeTrain : le wagon est affiché (le tableau à palettes se joue alors sur l'écran
//    d'information du wagon, pas en plein écran) ;
//  - famille : le panneau « Pause en famille » est ouvert (table de jeu du wagon).
import { useSyncExternalStore } from 'react'

let etat = { dansLeTrain: false, famille: false }
const abonnes = new Set()

function changer(changements) {
  etat = { ...etat, ...changements }
  abonnes.forEach((f) => f())
}

export const lireTrain = () => etat
export function signalerDansLeTrain(oui) {
  if (etat.dansLeTrain !== oui) changer({ dansLeTrain: oui })
}
export const ouvrirFamille = () => changer({ famille: true })
export const fermerFamille = () => changer({ famille: false })

function abonner(f) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

/** const { dansLeTrain, famille } = useTrain() */
export function useTrain() {
  return useSyncExternalStore(abonner, lireTrain)
}
