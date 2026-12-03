import { lazy } from 'react'
import { PLACES } from '../../plan'

const place = PLACES['casse-site']

export default {
  id: 'casse-site',
  nom: 'Casse-site',
  accroche: 'Brisez les plaques du musée pour faire réapparaître un souvenir effacé.',
  mecanique: 'Borne d’arcade',
  probabilites:
    'Aucune mise, aucun hasard sur le gain : mur complet = souvenir révélé et +3 jetons, à chaque fois.',
  position: [place.x, 0, place.z],
  rotation: place.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
