// Arrivée en navette : souvenir de la première visite et fin de l'arrivée.
// Ce fichier ne contient pas de 3D : la page peut décider sans rien télécharger.
import { ecrireJSON, lireJSON } from '../../lib/stockageLocal'
import { demarrer, jouerPalettes } from '../moteur'
import { lirePreparation, preparerVoyage } from '../preparation'
import { FRONTIERE, PARCOURS_DEFAUT, VITESSES } from '../scenario'

const CLE = 'casino-inventions:arrivee-vue'

/** true si le visiteur a déjà vu (ou passé) l'arrivée en navette. */
export const arriveeDejaVue = () => lireJSON(CLE, false) === true

/**
 * Sur le quai, on prépare le voyage : le code du casino et ses modèles 3D se chargent
 * pendant l'arrivée, et « Préparer le voyage » garde tout le site sur l'appareil (service
 * worker, en ligne seulement). Ainsi le casino s'ouvre même sous la mer, réseau coupé.
 */
export function preparerPendantLArrivee() {
  import('../../casino/Casino').catch(() => {})
  const { statut } = lirePreparation()
  if (statut !== 'pret' && statut !== 'en-cours') preparerVoyage().catch(() => {})
}

let derniereFin = 0

/**
 * Fin de l'arrivée (ou « Passer ») : la traversée démarre, déjà dans le tunnel juste après la
 * frontière (aller-retour, démo accélérée), et le tableau à palettes fait passer en anglais.
 * Tant que le voyage n'est pas prêt (tout n'est pas sur l'appareil), le réseau simulé du départ
 * est seulement « faible » : le casino doit pouvoir finir de se charger.
 */
export function finirArrivee({ sans3D = false } = {}) {
  // Une seule fin à la fois (double appel en mode strict de développement, double clic…).
  if (Date.now() - derniereFin < 2000) return
  derniereFin = Date.now()
  ecrireJSON(CLE, true)
  demarrer({
    parcours: PARCOURS_DEFAUT,
    vitesse: 'demo',
    depuis: Math.round(FRONTIERE * VITESSES.demo.trajet) + 1000,
    reseau: lirePreparation().statut === 'pret' ? null : 'faible',
  })
  // Sans 3D (pas de WebGL, mouvement réduit) : le tableau en simple fondu.
  jouerPalettes('en', { fondu: sans3D })
}
