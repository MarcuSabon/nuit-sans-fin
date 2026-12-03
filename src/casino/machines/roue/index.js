import { lazy } from 'react'
import { PLACES } from '../../plan'

export default {
  id: 'roue',
  nom: 'La Roue de la fortune',
  accroche: 'La roue choisit pour toi un thème du musée, adapté à ce que tu aimes déjà.',
  mecanique: 'Roue de la fortune',
  probabilites: 'à afficher : la taille de chaque case dépend de tes centres d’intérêt.',
  position: [PLACES.roue.x, 0, PLACES.roue.z], // voir ../../plan.js
  rotation: PLACES.roue.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
