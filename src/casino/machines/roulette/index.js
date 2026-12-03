import { lazy } from 'react'
import { PLACES } from '../../plan'

export default {
  id: 'roulette',
  nom: 'La Roulette du temps',
  accroche: 'Mise sur un siècle : la bille s’arrête sur une invention de cette époque, ou pas.',
  mecanique: 'Roulette',
  probabilites: 'à afficher avant chaque mise (part des inventions de chaque siècle).',
  position: [PLACES.roulette.x, 0, PLACES.roulette.z], // voir ../../plan.js
  rotation: PLACES.roulette.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
