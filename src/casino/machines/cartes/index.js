import { lazy } from 'react'

export default {
  id: 'cartes',
  nom: 'Plus tôt ou plus tard ?',
  accroche:
    'Une carte-invention est retournée : la suivante est-elle plus ancienne ou plus récente ?',
  mecanique: 'Jeu de cartes',
  probabilites: 'à afficher avant chaque pari (selon les cartes restantes).',
  position: [-20, 0, -1],
  rotation: Math.PI / 2,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
