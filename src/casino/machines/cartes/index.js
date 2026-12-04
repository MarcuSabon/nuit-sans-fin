import { lazy } from 'react'
import { PLACES } from '../../plan'

export default {
  id: 'cartes',
  nom: 'Plus tôt ou plus tard ?',
  accroche:
    'Une carte-invention est retournée : la suivante est-elle plus ancienne ou plus récente ? Remets la donne dans l’ordre du temps.',
  mecanique: 'Jeu de cartes',
  probabilites:
    'au hasard, environ 1 chance sur 2 par carte ; le compte exact des cartes plus anciennes et plus récentes du paquet s’affiche avant chaque choix. Aucun argent réel : les jetons se gagnent en apprenant.',
  position: [PLACES.cartes.x, 0, PLACES.cartes.z], // voir ../../plan.js
  rotation: PLACES.cartes.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
