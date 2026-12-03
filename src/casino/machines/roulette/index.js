import { lazy } from 'react'

export default {
  id: 'roulette',
  nom: 'La Roulette du temps',
  accroche: 'Mise sur un siècle : la bille s’arrête sur une invention de cette époque, ou pas.',
  mecanique: 'Roulette',
  probabilites: 'à afficher avant chaque mise (part des inventions de chaque siècle).',
  position: [20, 0, -1],
  rotation: -Math.PI / 2,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
