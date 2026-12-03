export const MESSAGES_MASCOTTE = {
  accueil: {
    texte: "Je suis Mémo, le guide des souvenirs. Je peux t'aider à découvrir le Jackpot.",
    expression: 'accueil',
    action: 'ouvrir-jackpot',
    libelle: 'Découvrir le Jackpot',
    priorite: 1,
  },
  secours: {
    texte:
      'Plus de jetons ? Le Jackpot propose trois jetons gratuits pour poursuivre tes découvertes.',
    expression: 'reflexion',
    action: 'atteindre-secours',
    libelle: 'Aller aux jetons gratuits',
    priorite: 3,
  },
  reussi: {
    texte: 'Bien joué ! Tu peux relire les inventions et comparer leurs dates.',
    expression: 'encouragement',
    action: 'relire-inventions',
    libelle: 'Relire les inventions',
    priorite: 2,
  },
  rate: {
    texte: 'La réponse est révélée dans les fiches. Comparons leurs dates pour comprendre.',
    expression: 'reflexion',
    action: 'relire-inventions',
    libelle: 'Relire les inventions',
    priorite: 2,
  },
  jackpot: {
    texte:
      'Tire le levier pour révéler trois inventions, puis choisis la plus ancienne. Les règles et les probabilités sont dans ce panneau.',
    expression: 'accueil',
  },
  question: {
    texte:
      'Choisis une invention parmi les trois. Prends ton temps : aucune limite de temps ne s’applique. Les dates seront révélées après ta réponse.',
    expression: 'reflexion',
  },
  rouleaux: {
    texte:
      'Les inventions arrivent. Tu pourras ensuite choisir la plus ancienne, sans limite de temps.',
    expression: 'reflexion',
  },
  roue: {
    texte:
      'La roue propose une visite gratuite de trois souvenirs. Les catégories contenant des souvenirs encore inconnus sont favorisées ; leurs chances sont affichées avant le tirage.',
    expression: 'accueil',
  },
  construction: {
    texte:
      'Cette machine se prépare encore. Le Jackpot est déjà jouable ; tu peux le rejoindre depuis le menu des machines.',
    expression: 'reflexion',
  },
  navette: {
    texte:
      'La Navette propose plusieurs activités autour de la traversée. Choisis une activité dans ce panneau, puis prends le temps de lire ses consignes.',
    expression: 'accueil',
  },
}

export function messageAide(contexte) {
  if (contexte.surface !== 'jeu') return MESSAGES_MASCOTTE.accueil
  if (contexte.machineId === 'roue') return MESSAGES_MASCOTTE.roue
  if (contexte.machineId === 'navette') return MESSAGES_MASCOTTE.navette
  if (contexte.machineId !== 'jackpot') return MESSAGES_MASCOTTE.construction
  if (['rouleaux', 'question'].includes(contexte.phase)) return MESSAGES_MASCOTTE[contexte.phase]
  if (contexte.secoursDisponible) return MESSAGES_MASCOTTE.secours
  if (contexte.resultat) return MESSAGES_MASCOTTE[contexte.resultat]
  return MESSAGES_MASCOTTE.jackpot
}
