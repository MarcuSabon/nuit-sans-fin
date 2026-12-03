import { lazy } from 'react'
import { PLACES } from '../../plan'

export default {
  id: 'cartes',
  nom: 'Plus tôt ou plus tard ?',
  accroche:
    'Une carte-invention est retournée : la suivante est-elle plus ancienne ou plus récente ?',
  mecanique: 'Jeu de cartes',
  probabilites: 'à afficher avant chaque pari (selon les cartes restantes).',
  position: [PLACES.cartes.x, 0, PLACES.cartes.z], // voir ../../plan.js
  rotation: PLACES.cartes.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
