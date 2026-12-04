import { lazy } from 'react'
import { PLACES } from '../../plan'

const place = PLACES['casse-site']

export default {
  id: 'casse-site',
  nom: 'Casse-site',
  accroche:
    'Lancez le soleil contre les plaques du musée : sa lumière fait réapparaître un souvenir effacé.',
  mecanique: 'Borne d’arcade',
  probabilites:
    'Aucune mise, aucun hasard sur le gain : mur complet = souvenir révélé et +3 jetons, à chaque fois.',
  en: {
    nom: 'Casse-site Breakout',
    accroche: 'Throw the sun at the museum wall panels: its light brings a faded memory back.',
    mecanique: 'Arcade cabinet',
    probabilites:
      'No betting, no luck involved: a complete wall always reveals the memory and gives +3 tokens.',
  },
  position: [place.x, 0, place.z],
  rotation: place.rotation,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
