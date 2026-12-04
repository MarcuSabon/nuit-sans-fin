// Textes de « La Roue de la fortune » (français et anglais).
export const TEXTES = {
  fr: {
    'roue.regle': ({ gainVisite, gainQuestion }) =>
      `Tourner la roue est gratuit. Elle tire un thème et ouvre une visite guidée de 3 souvenirs : +${gainVisite} jeton par souvenir jamais vu, puis +${gainQuestion} jetons pour la bonne réponse.`,
    'roue.tourner': 'Tourner la roue',
    'roue.retourner': 'Tourner à nouveau',
    'roue.tourne': 'La roue tourne…',
    'roue.parts': 'Les parts de la roue',
    'roue.part': ({ nom, pourcent }) => `${nom} : ${pourcent}`,
    'roue.ia':
      'Le croupier agrandit les thèmes que tu as aimés (questions réussies) : une part grandit d’une unité par réussite, jusqu’à trois fois sa taille.',
    'roue.theme': ({ nom }) => `La roue s'arrête sur : ${nom}. Visite guidée !`,
    'roue.souvenir': ({ i, n }) => `Souvenir ${i} sur ${n}`,
    'roue.nouveau': ({ gain }) => `Jamais vu : +${gain} jeton.`,
    'roue.suivant': 'Souvenir suivant',
    'roue.versQuestion': 'Fin de la visite : une question',
    'roue.question': ({ gain }) =>
      `Laquelle de ces inventions est la plus ancienne ? (+${gain} jetons si juste)`,
    'roue.bravo': ({ nom, gain }) => `Bravo ! ${nom} est la plus ancienne. +${gain} jetons.`,
    'roue.rate': ({ nom, annee }) => `Raté : la plus ancienne était ${nom} (${annee}).`,
    'roue.finVisite': 'Fin de la visite. Tourne la roue pour un autre thème.',
    'roue.futur': 'Souvenir du futur',
    'roue.enSavoirPlus': 'En savoir plus',
    'roue.enSavoirPlusSur': ({ nom }) => ` sur ${nom} (nouvel onglet)`,
  },
  en: {
    'roue.regle': ({ gainVisite, gainQuestion }) =>
      `Spinning the wheel is free. It draws a theme and opens a guided tour of 3 memories: +${gainVisite} token per memory never seen, then +${gainQuestion} tokens for the right answer.`,
    'roue.tourner': 'Spin the wheel',
    'roue.retourner': 'Spin again',
    'roue.tourne': 'The wheel is spinning…',
    'roue.parts': 'The slices of the wheel',
    'roue.part': ({ nom, pourcent }) => `${nom}: ${pourcent}`,
    'roue.ia':
      'The croupier enlarges the themes you liked (questions you got right): a slice grows by one unit per success, up to three times its size.',
    'roue.theme': ({ nom }) => `The wheel stops on: ${nom}. Guided tour!`,
    'roue.souvenir': ({ i, n }) => `Memory ${i} of ${n}`,
    'roue.nouveau': ({ gain }) => `Never seen: +${gain} token.`,
    'roue.suivant': 'Next memory',
    'roue.versQuestion': 'End of the tour: one question',
    'roue.question': ({ gain }) =>
      `Which of these inventions is the oldest? (+${gain} tokens if right)`,
    'roue.bravo': ({ nom, gain }) => `Well done! ${nom} is the oldest. +${gain} tokens.`,
    'roue.rate': ({ nom, annee }) => `Not quite: the oldest was ${nom} (${annee}).`,
    'roue.finVisite': 'End of the tour. Spin the wheel for another theme.',
    'roue.futur': 'Memory from the future',
    'roue.enSavoirPlus': 'Learn more',
    'roue.enSavoirPlusSur': ({ nom }) => ` about ${nom} (new tab, in French)`,
  },
}
