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
      'Tourne la roue gratuitement pour lancer une visite guidée de trois souvenirs : +1 jeton par souvenir jamais vu, puis +2 jetons à la question finale. Les parts de chaque thème sont affichées avant de tourner.',
    expression: 'accueil',
  },
  roulette: {
    texte:
      'La bille choisit une invention : mise 1 jeton sur son époque parmi les 4 proposées (1 chance sur 4 au hasard, +3 jetons si tu trouves). Si tu n’as plus de jetons, un bouton gratuit t’en redonne 3.',
    expression: 'accueil',
  },
  cartes: {
    texte:
      'Compare chaque nouvelle carte-invention avec la précédente : plus ancienne ou plus récente ? Les chances exactes sont affichées avant chaque choix (+1 jeton par bonne réponse, +3 en bonus pour un sans-faute).',
    expression: 'accueil',
  },
  'casse-site': {
    texte:
      'Lance le soleil contre les plaques du musée pour dévoiler un souvenir caché (+3 jetons par mur complété). Déplace la raquette aux flèches ou Q/D, Espace pour lancer, ou utilise le mode tour par tour.',
    expression: 'accueil',
  },
  construction: {
    texte:
      'Cette machine se prépare encore. Les autres machines du Grand Palais sont déjà jouables !',
    expression: 'reflexion',
  },
}

export function messageAide(contexte) {
  if (contexte.surface !== 'jeu') return MESSAGES_MASCOTTE.accueil
  if (contexte.machineId === 'roue') return MESSAGES_MASCOTTE.roue
  if (contexte.machineId === 'roulette') return MESSAGES_MASCOTTE.roulette
  if (contexte.machineId === 'cartes') return MESSAGES_MASCOTTE.cartes
  if (contexte.machineId === 'casse-site') return MESSAGES_MASCOTTE['casse-site']
  if (contexte.machineId !== 'jackpot') return MESSAGES_MASCOTTE.construction
  if (['rouleaux', 'question'].includes(contexte.phase)) return MESSAGES_MASCOTTE[contexte.phase]
  if (contexte.secoursDisponible) return MESSAGES_MASCOTTE.secours
  if (contexte.resultat) return MESSAGES_MASCOTTE[contexte.resultat]
  return MESSAGES_MASCOTTE.jackpot
}
