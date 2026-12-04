// Textes de « La Jonction » (pause en famille du train) : const { t } = useTraduction(TEXTES)

const fr = {
  'jonction.titre': 'La Jonction',
  'jonction.regles':
    'Deux équipes creusent le tunnel chacune de son côté. Défi croisé : l’équipe France répond en anglais, la Team UK en français. Chaque bonne réponse fait avancer votre tunnelier d’un segment ; vous gagnez ensemble quand les deux tunneliers se rejoignent (12 segments au total). Une erreur n’est jamais punie.',
  'jonction.equipeFr': 'Nom de l’équipe France (part de Coquelles, répond en anglais)',
  'jonction.equipeUk': 'Nom de la Team UK (part de Folkestone, répond en français)',
  'jonction.nomFr': 'Équipe France',
  'jonction.nomUk': 'Team UK',
  'jonction.niveau': 'Niveau',
  'jonction.petits': '6–9 ans',
  'jonction.grands': '10 ans et plus',
  'jonction.commencer': 'Commencer à creuser',
  'jonction.tour': ({ equipe, langue }) => `À vous, ${equipe} ! Répondez en ${langue}.`,
  'jonction.enAnglais': 'anglais',
  'jonction.enFrancais': 'français',
  'jonction.indice': 'Indice : voir dans ma langue',
  'jonction.indiceTitre': 'Dans votre langue :',
  'jonction.bravo': ({ equipe }) => `Bonne réponse ! Le tunnelier de ${equipe} avance. +1 jeton.`,
  'jonction.rate': ({ reponse }) => `Pas tout à fait : la bonne réponse était « ${reponse} ».`,
  'jonction.savais': 'Le savais-tu ?',
  'jonction.suivant': 'Tour suivant',
  'jonction.voirJonction': 'Voir la jonction !',
  'jonction.etat': ({ fr, uk, nomFr, nomUk, reste }) =>
    `${nomFr} : ${fr} segment${fr > 1 ? 's' : ''} · ${nomUk} : ${uk} segment${uk > 1 ? 's' : ''} · encore ${reste} avant la jonction`,
  'jonction.coupe': 'Coupe du tunnel sous la mer',
  'jonction.finTitre': 'Jonction !',
  'jonction.finTexte':
    'Vos deux tunneliers se sont rejoints sous la mer. C’est exactement ce qui s’est passé le 1er décembre 1990 : les équipes française et britannique se sont serré la main à travers le trou.',
  'jonction.gains': ({ n }) =>
    `Vous avez gagné ${n} jeton${n > 1 ? 's' : ''} ensemble (dont 3 pour la jonction).`,
  'jonction.rejouer': 'Rejouer',
  'jonction.plusDeQuestions': 'Plus de nouvelles questions : bravo, vous les avez toutes vues !',
  'famille.titre': 'Pause en famille',
  'famille.intro':
    'Une activité à faire ensemble autour de la table, sans réseau : tout se passe sur cet appareil.',
  'famille.retour': 'Retour dans le train',
}

const en = {
  'jonction.titre': 'The Breakthrough',
  'jonction.regles':
    'Two teams dig the tunnel, each from its own side. Cross challenge: the France team answers in English, Team UK in French. Each correct answer moves your tunnel boring machine forward one segment; you win together when both machines meet (12 segments in total). A mistake is never punished.',
  'jonction.equipeFr': 'France team name (starts from Coquelles, answers in English)',
  'jonction.equipeUk': 'Team UK name (starts from Folkestone, answers in French)',
  'jonction.nomFr': 'Équipe France',
  'jonction.nomUk': 'Team UK',
  'jonction.niveau': 'Level',
  'jonction.petits': 'Ages 6–9',
  'jonction.grands': 'Ages 10 and up',
  'jonction.commencer': 'Start digging',
  'jonction.tour': ({ equipe, langue }) => `Your turn, ${equipe}! Answer in ${langue}.`,
  'jonction.enAnglais': 'English',
  'jonction.enFrancais': 'French',
  'jonction.indice': 'Hint: show in my language',
  'jonction.indiceTitre': 'In your language:',
  'jonction.bravo': ({ equipe }) => `Correct! ${equipe}’s machine moves forward. +1 token.`,
  'jonction.rate': ({ reponse }) => `Not quite: the right answer was “${reponse}”.`,
  'jonction.savais': 'Did you know?',
  'jonction.suivant': 'Next turn',
  'jonction.voirJonction': 'See the breakthrough!',
  'jonction.etat': ({ fr, uk, nomFr, nomUk, reste }) =>
    `${nomFr}: ${fr} segment${fr === 1 ? '' : 's'} · ${nomUk}: ${uk} segment${uk === 1 ? '' : 's'} · ${reste} more before the breakthrough`,
  'jonction.coupe': 'Cross-section of the tunnel under the sea',
  'jonction.finTitre': 'Breakthrough!',
  'jonction.finTexte':
    'Your two machines have met under the sea. That is exactly what happened on 1 December 1990: the French and British teams shook hands through the hole.',
  'jonction.gains': ({ n }) =>
    `You won ${n} token${n === 1 ? '' : 's'} together (3 of them for the breakthrough).`,
  'jonction.rejouer': 'Play again',
  'jonction.plusDeQuestions': 'No new questions left: well done, you have seen them all!',
  'famille.titre': 'Family break',
  'famille.intro':
    'An activity to share around the table, offline: everything happens on this device.',
  'famille.retour': 'Back to the train',
}

export const TEXTES = { fr, en }
