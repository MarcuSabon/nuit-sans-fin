import { lazy } from 'react'

// La pause en famille de la traversée sous la Manche (défi Getlink - Eurotunnel) :
// trois activités 100 % hors ligne. Traductions anglaises : src/i18n/contenus.en.js.
export default {
  id: 'navette',
  nom: 'La Navette sous la Manche',
  accroche:
    'Une pause en famille, même sans réseau : un jeu bilingue en équipes, une chasse au trésor à bord et une carte postale à envoyer.',
  mecanique: 'Jeu en famille',
  probabilites:
    'aucun hasard : 1 jeton par bonne réponse, +3 à la jonction, +4 pour la première chasse complète.',
  // Devant à droite, tournée vers l'entrée : visible dès l'arrivée dans la salle, sans
  // gêner le passage vers le fond. Large (quai + wagon ≈ 3 m) : emprise au sol agrandie.
  position: [4.2, 0, 1.5],
  rotation: -0.7,
  emprise: 1.6,
  Modele: lazy(() => import('./Modele')),
  Jeu: lazy(() => import('./Jeu')),
}
