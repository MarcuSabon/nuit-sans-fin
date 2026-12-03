import { lazy } from 'react'

export default {
  id: 'roue',
  nom: 'La Roue de la fortune',
  accroche: 'La roue choisit pour toi un thème du musée, adapté à ce que tu aimes déjà.',
  mecanique: 'Roue de la fortune',
  probabilites: 'à afficher : la taille de chaque case dépend de tes centres d’intérêt.',
  position: [6.5, 0, -2],
  rotation: -0.55,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
