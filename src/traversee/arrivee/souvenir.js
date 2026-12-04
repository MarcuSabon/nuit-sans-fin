// Arrivée en navette : préparation du voyage et fin de l'arrivée.
// Ce fichier ne contient pas de 3D : la page peut décider sans rien télécharger.
import { demarrer, lireTraversee, terminer } from '../moteur'
import { lirePreparation, preparerVoyage } from '../preparation'
import { PARCOURS_DEFAUT } from '../scenario'

/**
 * Sur le quai, on prépare le voyage : le code du casino et ses modèles 3D se chargent
 * pendant l'arrivée, et « Préparer le voyage » garde tout le site sur l'appareil (service
 * worker, en ligne seulement). Ainsi le casino s'ouvre même sous la mer, réseau coupé.
 */
export function preparerPendantLArrivee() {
  import('../../casino/Casino').catch(() => {})
  // Les modèles du casino aussi : sous la mer, le réseau sera coupé.
  import('../../casino/modeles').then((m) => m.prechargerModeles()).catch(() => {})
  const { statut } = lirePreparation()
  if (statut !== 'pret' && statut !== 'en-cours') preparerVoyage().catch(() => {})
}

// Une traversée a-t-elle été lancée depuis l'ouverture de la page ? La visite commence
// toujours sur le quai : celle gardée dans le navigateur vient d'une visite précédente
// (finie, ou arrivée à quai : le train ne roulerait plus).
let lanceeIci = false

/** Sur le quai : la traversée d'une visite précédente est oubliée (ni tunnel ni réseau coupé). */
export function oublierTraverseePrecedente() {
  if (!lanceeIci && lireTraversee().active) terminer()
}

/**
 * Retour au quai depuis le hall (mouvement réduit : l'arrivée avait été sautée, le visiteur
 * la demande quand même). La traversée lancée à l'entrée du casino s'arrête : le train est
 * de nouveau en gare, et la vraie traversée partira avec la navette.
 */
export function revenirAuQuai() {
  lanceeIci = false
  if (lireTraversee().active) terminer()
}

/**
 * Le train démarre : une NOUVELLE traversée commence au départ de Coquelles (aller-retour,
 * démo accélérée). Remous, tunnel, frontière et surprises se vivent alors dans le train,
 * ou dans le casino si l'on y est allé.
 */
export function demarrerTraversee() {
  lanceeIci = true
  demarrer({ parcours: PARCOURS_DEFAUT, vitesse: 'demo' })
}

/**
 * Fin de l'arrivée (porte du casino, « Passer », ou pas de 3D) : la traversée prise dans le
 * train continue ; si l'on n'a pas pris le train, elle commence. La langue changera à la
 * frontière, au milieu du tunnel, avec le petit tableau à palettes dans un coin.
 */
export function finirArrivee() {
  if (!lanceeIci) demarrerTraversee()
}
