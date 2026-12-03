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
  position: [place.x, 0, place.z],
  rotation: place.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
