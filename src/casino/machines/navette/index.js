import { lazy } from 'react'
import { PLACES } from '../../plan'

// La pause en famille de la traversée sous la Manche (défi Getlink - Eurotunnel) :
// trois activités 100 % hors ligne. Traductions anglaises : src/i18n/contenus.en.js.
export default {
  id: 'navette',
  nom: 'La Navette sous la Manche',
  accroche:
    'Une pause en famille, même sans réseau : un jeu bilingue en équipes, une chasse au trésor à bord et une carte postale à envoyer.',
  mecanique: 'Jeu en famille',
  probabilites:
    'aucun hasard : 1 jeton par bonne réponse, +3 à la jonction, +4 pour la première chasse complète.',
  position: [PLACES.navette.x, 0, PLACES.navette.z], // voir ../../plan.js (hall d'entrée)
  rotation: PLACES.navette.rotation,
  // Large (quai + wagon ≈ 3 m) : emprise au sol agrandie (collisions et halo).
  emprise: 1.6,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
