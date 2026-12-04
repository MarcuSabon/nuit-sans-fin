import { lazy } from 'react'
import { PLACES } from '../../plan'

export default {
  id: 'roulette',
  nom: 'La Roulette du temps',
  accroche:
    'La bille s’arrête sur une invention : mise sur son époque. La chance choisit l’invention, ton savoir place le jeton.',
  mecanique: 'Roulette',
  probabilites:
    'au hasard, 1 chance sur le nombre d’époques du tapis (4 aujourd’hui, rappelé au-dessus de la roue) de trouver la bonne époque (+3 jetons pour 1 misé) ; chaque époque regroupe à peu près autant d’inventions. Aucun argent réel.',
  position: [PLACES.roulette.x, 0, PLACES.roulette.z], // voir ../../plan.js
  rotation: PLACES.roulette.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
