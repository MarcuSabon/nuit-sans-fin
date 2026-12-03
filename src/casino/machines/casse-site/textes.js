export const TEXTES = {
  fr: {
    commandes:
      'Déplacez la raquette avec les flèches, les touches Q et D, la souris ou le doigt. Espace lance la balle. Échap met en pause.',
    commandesTour: 'Choisissez une plaque, puis brisez-la pour révéler un fragment du souvenir.',
    progression: ({ n, total, score }) =>
      `${n} ${n === 1 ? 'plaque cassée' : 'plaques cassées'} sur ${total} · Score ${score}`,
    vies: ({ n }) => `${n} ${n === 1 ? 'vie' : 'vies'}`,
    victoire: 'Souvenir révélé !',
    defaite: 'Partie terminée. Rejouez pour poursuivre ce mur.',
    enPause: 'En pause',
    terrain: 'Terrain de casse-briques',
    souvenir: 'Souvenir du futur · Fiction',
    titreSouvenir: 'Le béton qui respire',
    resumeSouvenir:
      'Marseille, 2038. Un collectif fait pousser des micro-algues dans les façades pour rafraîchir les rues.',
    lancer: 'Lancer la balle',
    pause: 'Pause',
    reprendre: 'Reprendre',
    rejouer: 'Rejouer',
    tourParTour: 'Mode tour par tour',
    reinitialiser: 'Réinitialiser le mur',
    confirmer: 'Remettre toutes les plaques et effacer la progression de ce mur ?',
    cible: 'Plaque à briser',
    plaque: 'Ligne {ligne}, colonne {colonne}',
    briser: 'Briser la plaque',
    sauvegardee: 'Les plaques cassées sont conservées dans ce navigateur.',
    cookieBloque:
      'La progression ne peut pas être sauvegardée. Vérifiez que le navigateur accepte les cookies.',
  },
  en: {
    commandes:
      'Move the paddle with the arrow keys, Q and D, your mouse or your finger. Press Space to launch and Escape to pause.',
    commandesTour: 'Choose a panel and break it to reveal part of the memory.',
    progression: ({ n, total, score }) =>
      `${n} of ${total} ${n === 1 ? 'panel' : 'panels'} broken · Score ${score}`,
    vies: ({ n }) => `${n} ${n === 1 ? 'life' : 'lives'}`,
    victoire: 'Memory revealed!',
    defaite: 'Game over. Play again to continue breaking this wall.',
    enPause: 'Paused',
    terrain: 'Breakout playfield',
    souvenir: 'Memory from the future · Fiction',
    titreSouvenir: 'Breathing concrete',
    resumeSouvenir:
      'Marseille, 2038. A collective grows microalgae in building façades to cool the streets.',
    lancer: 'Launch the ball',
    pause: 'Pause',
    reprendre: 'Resume',
    rejouer: 'Play again',
    tourParTour: 'Turn-based mode',
    reinitialiser: 'Reset the wall',
    confirmer: 'Restore all panels and erase your progress on this wall?',
    cible: 'Panel to break',
    plaque: 'Row {ligne}, column {colonne}',
    briser: 'Break the panel',
    sauvegardee: 'Broken panels are saved in this browser.',
    cookieBloque: 'Progress could not be saved. Check that your browser allows cookies.',
  },
}
