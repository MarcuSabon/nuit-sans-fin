// Arrivée en navette : préparation du voyage et fin de l'arrivée.
// Ce fichier ne contient pas de 3D : la page peut décider sans rien télécharger.
import { demarrer, lireTraversee } from '../moteur'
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

/**
 * Le train démarre (ou on passe l'arrivée) : la traversée commence au départ de Coquelles
 * (aller-retour, démo accélérée), sauf si elle est déjà en cours. Remous, tunnel, frontière
 * et surprises se vivent alors dans le train, ou dans le casino si l'on y est allé.
 */
export function demarrerTraversee() {
  if (lireTraversee().active) return
  demarrer({ parcours: PARCOURS_DEFAUT, vitesse: 'demo' })
}

/**
 * Fin de l'arrivée (porte du casino, « Passer », ou pas de 3D) : la traversée continue, ou
 * commence si on n'a pas pris le train. La langue changera à la frontière, au milieu du
 * tunnel, avec le petit tableau à palettes dans un coin.
 */
export function finirArrivee() {
  demarrerTraversee()
}
