// Où est le visiteur, et ce qu'on demande au train. Aucun code 3D ici : le casino, le tableau
// à palettes et les annonces peuvent le lire sans rien télécharger.
//  - dansLeTrain : le wagon est affiché (le tableau à palettes se joue alors sur l'écran
//    d'information du wagon, pas en plein écran) ;
//  - famille : le panneau « Pause en famille » est ouvert (table de jeu du wagon) ;
//  - message : ce que l'arrivée montre en bas de l'écran ('conversation', 'annonce' affichée
//    ou en attente, ou null). Les cartes d'événement attendent leur tour (une à la fois) ;
//  - carte : une carte d'événement est affichée (l'arrivée met alors ses annonces en file).
import { useSyncExternalStore } from 'react'

let etat = { dansLeTrain: false, famille: false, message: null, carte: false }
const abonnes = new Set()

function changer(changements) {
  etat = { ...etat, ...changements }
  abonnes.forEach((f) => f())
}

export const lireTrain = () => etat
export function signalerDansLeTrain(oui) {
  if (etat.dansLeTrain !== oui) changer({ dansLeTrain: oui })
}
export function signalerMessageArrivee(message) {
  if (etat.message !== message) changer({ message })
}
export function signalerCarte(oui) {
  if (etat.carte !== oui) changer({ carte: oui })
}
export const ouvrirFamille = () => changer({ famille: true })
export const fermerFamille = () => changer({ famille: false })

function abonner(f) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

/** const { dansLeTrain, famille, message, carte } = useTrain() */
export function useTrain() {
  return useSyncExternalStore(abonner, lireTrain)
}
