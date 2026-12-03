import { lazy } from 'react'
import { PLACES } from '../../plan'

export default {
  id: 'roue',
  nom: 'La Roue de la fortune',
  accroche:
    'Une visite gratuite de trois souvenirs : un thème, puis des passerelles vers d’autres découvertes.',
  mecanique: 'Roue de la fortune',
  probabilites:
    '100 % des tours révèlent trois souvenirs. Aucune mise ni gain de jetons. Les chances de chaque thème au prochain tour sont affichées ci-dessous.',
  position: [PLACES.roue.x, 0, PLACES.roue.z], // voir ../../plan.js
  rotation: PLACES.roue.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
