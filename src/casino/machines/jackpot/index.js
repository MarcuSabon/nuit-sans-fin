import { lazy } from 'react'
import { PLACES } from '../../plan'

// Machine de référence : à copier pour comprendre le contrat d'une machine complète.
export default {
  id: 'jackpot',
  nom: 'Le Jackpot des époques',
  accroche:
    'Tire le levier : trois inventions apparaissent. Devine laquelle est la plus ancienne pour gagner des jetons.',
  mecanique: 'Machine à sous',
  probabilites:
    'calculées en direct sous les rouleaux, selon ta progression. Aucun argent réel : les jetons se gagnent en apprenant.',
  position: [PLACES.jackpot.x, 0, PLACES.jackpot.z], // voir ../../plan.js
  rotation: PLACES.jackpot.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
