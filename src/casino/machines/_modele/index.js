// MACHINE MODÈLE : copie ce dossier vers machines/<id>/, remplis cette fiche,
// puis ajoute une ligne dans registre.js. Contrat : AGENTS.md §5.
import { lazy } from 'react'

export default {
  id: 'ma-machine', // identique au nom du dossier
  nom: 'Nom affiché de la machine',
  accroche: 'Une phrase qui donne envie de jouer et dit ce que le visiteur va découvrir.',
  mecanique: 'Mécanique de casino détournée (roulette, cartes, jetons…)',
  probabilites: 'Les vraies chances de gain, affichées avant de jouer.',
  position: [0, 0, 3], // [x, 0, z] dans une zone libre de la salle (voir registre.js)
  rotation: 0, // en radians autour de l'axe vertical ; 0 = face au visiteur
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
