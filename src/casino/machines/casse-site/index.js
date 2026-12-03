import { lazy } from 'react'
import { PLACES } from '../../plan'

const place = PLACES['casse-site']

export default {
  id: 'casse-site',
  nom: 'Casse-site',
  accroche: 'Brisez les plaques du musée pour faire réapparaître un souvenir de 2046.',
  mecanique: 'Borne d’arcade',
  probabilites:
    'Aucun tirage ni mise. Le souvenir est révélé quand toutes les plaques sont cassées.',
  en: {
    nom: 'Casse-site Breakout',
    accroche: 'Break the museum wall panels to uncover a memory from the future.',
    mecanique: 'Arcade cabinet',
    probabilites: 'No betting or random draws. Break every panel to reveal the memory.',
  },
  position: [place.x, 0, place.z],
  rotation: place.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
