// Textes du jeu « Plus tôt ou plus tard ? » (français et anglais).
export const TEXTES = {
  fr: {
    'cartes.regle': ({ mise, gain, bonus, n }) =>
      `Mise : ${mise} jeton. Chaque bonne réponse rapporte ${gain} jeton ; les ${n} cartes justes d'affilée, ${bonus} de plus.`,
    'cartes.distribuer': ({ mise }) => `Distribuer les cartes (${mise} jeton)`,
    'cartes.rejouer': ({ mise }) => `Nouvelle donne (${mise} jeton)`,
    'cartes.secours': ({ n }) => `Recevoir ${n} jetons gratuits`,
    'cartes.secoursMessage': ({ n }) => `La maison t'offre ${n} jetons pour continuer à apprendre.`,
    'cartes.reference': 'Carte retournée',
    'cartes.suivante': 'Carte suivante',
    'cartes.cachee': 'Année cachée',
    'cartes.question': ({ nom }) =>
      `Cette invention est-elle plus ancienne ou plus récente que ${nom} ?`,
    'cartes.plusAncienne': 'Plus ancienne',
    'cartes.plusRecente': 'Plus récente',
    'cartes.chances': ({ anciennes, recentes, total }) =>
      total === 1
        ? `Compte des cartes : c'est la dernière du paquet, et elle est ${anciennes ? 'plus ancienne' : 'plus récente'} que la carte retournée.`
        : `Compte des cartes : parmi les ${total} cartes encore dans le paquet, ${anciennes} ${anciennes > 1 ? 'sont plus anciennes' : 'est plus ancienne'} et ${recentes} ${recentes > 1 ? 'plus récentes' : 'plus récente'} que la carte retournée. Au hasard, « plus ancienne » a donc ${anciennes} chance${anciennes > 1 ? 's' : ''} sur ${total}.`,
    'cartes.juste': ({ nom, annee, gain }) => `Bien vu ! ${nom} : ${annee}. +${gain} jeton.`,
    'cartes.rate': ({ nom, annee }) => `Raté : ${nom} : ${annee}. La donne s'arrête là.`,
    'cartes.sansFaute': ({ bonus }) =>
      `Sans faute, toutes les cartes sont en ordre ! +${bonus} jetons.`,
    'cartes.score': ({ n, total }) => `Cartes justes : ${n} sur ${total}.`,
    'cartes.ordre': 'Les cartes de la donne, de la plus ancienne à la plus récente',
    'cartes.futur': 'Souvenir du futur',
    'cartes.enSavoirPlus': 'En savoir plus',
    'cartes.enSavoirPlusSur': ({ nom }) => ` sur ${nom} (nouvel onglet)`,
  },
  en: {
    'cartes.regle': ({ mise, gain, bonus, n }) =>
      `Bet: ${mise} token. Each right answer earns ${gain} token; all ${n} cards right in a row, ${bonus} more.`,
    'cartes.distribuer': ({ mise }) => `Deal the cards (${mise} token)`,
    'cartes.rejouer': ({ mise }) => `New deal (${mise} token)`,
    'cartes.secours': ({ n }) => `Get ${n} free tokens`,
    'cartes.secoursMessage': ({ n }) => `The house gives you ${n} tokens to keep learning.`,
    'cartes.reference': 'Face-up card',
    'cartes.suivante': 'Next card',
    'cartes.cachee': 'Year hidden',
    'cartes.question': ({ nom }) => `Is this invention older or more recent than ${nom}?`,
    'cartes.plusAncienne': 'Older',
    'cartes.plusRecente': 'More recent',
    'cartes.chances': ({ anciennes, recentes, total }) =>
      total === 1
        ? `Card count: it is the last card in the deck, and it is ${anciennes ? 'older' : 'more recent'} than the face-up card.`
        : `Card count: of the ${total} cards still in the deck, ${anciennes} ${anciennes === 1 ? 'is' : 'are'} older and ${recentes} more recent than the face-up card. Guessing “older” therefore has ${anciennes} chance${anciennes === 1 ? '' : 's'} in ${total}.`,
    'cartes.juste': ({ nom, annee, gain }) => `Well spotted! ${nom}: ${annee}. +${gain} token.`,
    'cartes.rate': ({ nom, annee }) => `Not quite: ${nom}: ${annee}. The deal ends here.`,
    'cartes.sansFaute': ({ bonus }) => `Flawless, every card is in order! +${bonus} tokens.`,
    'cartes.score': ({ n, total }) => `Right cards: ${n} out of ${total}.`,
    'cartes.ordre': 'The cards of this deal, from oldest to most recent',
    'cartes.futur': 'Memory from the future',
    'cartes.enSavoirPlus': 'Learn more',
    'cartes.enSavoirPlusSur': ({ nom }) => ` about ${nom} (new tab, in French)`,
  },
}
