import { lazy } from 'react'
import { PLACES } from '../../plan'

export default {
  id: 'roue',
  nom: 'La Roue de la fortune',
  accroche:
    'La roue choisit pour toi un thème du musée, adapté à ce que tu aimes déjà, et ouvre une visite guidée de 3 souvenirs.',
  mecanique: 'Roue de la fortune',
  probabilites:
    'la part de chaque thème, en pourcentage, est affichée à côté de la roue ; elle grandit avec tes réussites. Tourner est gratuit.',
  position: [PLACES.roue.x, 0, PLACES.roue.z], // voir ../../plan.js
  rotation: PLACES.roue.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
