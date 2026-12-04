// Textes de « La Roulette du temps » (français et anglais).
export const TEXTES = {
  fr: {
    'roulette.regle': ({ mise, gain, n }) =>
      `Mise : ${mise} jeton. La bille s'arrête sur une invention : place ton jeton sur son époque. Bonne époque : +${gain} jetons. Au hasard, 1 chance sur ${n}.`,
    'roulette.lancer': ({ mise }) => `Lancer la bille (${mise} jeton)`,
    'roulette.relancer': ({ mise }) => `Relancer la bille (${mise} jeton)`,
    'roulette.secours': ({ n }) => `Recevoir ${n} jetons gratuits`,
    'roulette.secoursMessage': ({ n }) =>
      `La maison t'offre ${n} jetons pour continuer à apprendre.`,
    'roulette.tourne': 'La bille tourne…',
    'roulette.arret': ({ nom }) => `La bille s'arrête sur : ${nom}. Sur quelle époque mises-tu ?`,
    'roulette.case': 'Case de la bille',
    'roulette.tapis': 'Le tapis des époques',
    'roulette.epoque': ({ debut, fin, n }) =>
      `${debut} – ${fin} (${n} invention${n > 1 ? 's' : ''})`,
    'roulette.gagne': ({ nom, annee, gain }) => `Gagné ! ${nom} : ${annee}. +${gain} jetons.`,
    'roulette.perdu': ({ nom, annee, epoque }) => `Perdu : ${nom} : ${annee}, époque ${epoque}.`,
    'roulette.futur': 'Souvenir du futur',
    'roulette.enSavoirPlus': 'En savoir plus',
    'roulette.enSavoirPlusSur': ({ nom }) => ` sur ${nom} (nouvel onglet)`,
    'roulette.epoques':
      'Les époques coupent le musée en parts à peu près égales (le nombre d’inventions est indiqué).',
  },
  en: {
    'roulette.regle': ({ mise, gain, n }) =>
      `Bet: ${mise} token. The ball stops on an invention: place your chip on its era. Right era: +${gain} tokens. Guessing, 1 chance in ${n}.`,
    'roulette.lancer': ({ mise }) => `Spin the ball (${mise} token)`,
    'roulette.relancer': ({ mise }) => `Spin again (${mise} token)`,
    'roulette.secours': ({ n }) => `Get ${n} free tokens`,
    'roulette.secoursMessage': ({ n }) => `The house gives you ${n} tokens to keep learning.`,
    'roulette.tourne': 'The ball is spinning…',
    'roulette.arret': ({ nom }) => `The ball stops on: ${nom}. Which era do you bet on?`,
    'roulette.case': 'Ball pocket',
    'roulette.tapis': 'The table of eras',
    'roulette.epoque': ({ debut, fin, n }) =>
      `${debut} – ${fin} (${n} invention${n > 1 ? 's' : ''})`,
    'roulette.gagne': ({ nom, annee, gain }) => `You win! ${nom}: ${annee}. +${gain} tokens.`,
    'roulette.perdu': ({ nom, annee, epoque }) => `You lose: ${nom}: ${annee}, era ${epoque}.`,
    'roulette.futur': 'Memory from the future',
    'roulette.enSavoirPlus': 'Learn more',
    'roulette.enSavoirPlusSur': ({ nom }) => ` about ${nom} (new tab, in French)`,
    'roulette.epoques':
      'The eras split the museum into roughly equal shares (the number of inventions is shown).',
  },
}
