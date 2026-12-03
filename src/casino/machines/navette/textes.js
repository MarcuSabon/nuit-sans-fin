// Textes de la machine « La Navette sous la Manche » : const { t } = useTraduction(TEXTES)

const fr = {
  'menu.intro':
    'Trois activités à faire ensemble, sans réseau : tout se passe sur cet appareil. Restez à bord et suivez les consignes de l’équipage.',
  'menu.titre': 'Choisissez une activité',
  'menu.jonction': 'La Jonction',
  'menu.jonctionAide': 'Jeu bilingue à deux équipes : creusez le tunnel jusqu’à vous rejoindre.',
  'menu.chasse': 'Chasse au trésor du Shuttle',
  'menu.chasseAide': '8 défis à trouver autour de vous, dans la navette.',
  'menu.carte': 'Carte postale',
  'menu.carteAide': 'Écrivez un petit mot : il partira tout seul au retour du réseau.',
  retour: 'Retour au menu',

  // La Jonction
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
  'jonction.ecrire': 'Écrire une carte postale',
  'jonction.plusDeQuestions': 'Plus de nouvelles questions : bravo, vous les avez toutes vues !',

  // Chasse au trésor
  'chasse.titre': 'Chasse au trésor du Shuttle',
  'chasse.regles':
    'Trouvez ces 8 choses autour de vous, sans quitter votre place. Bonus : dites-les aussi dans l’autre langue ! +4 jetons pour la première chasse complète.',
  'chasse.securite': 'Restez à bord et suivez les consignes de l’équipage.',
  'chasse.trouve': 'Trouvé !',
  'chasse.bonus': 'Dit dans l’autre langue',
  'chasse.progression': ({ n, total, bonus }) =>
    `${n} / ${total} trouvé${n > 1 ? 's' : ''} · ${bonus} bonus`,
  'chasse.complete': 'Chasse complète, bravo ! +4 jetons.',
  'chasse.dejaComplete':
    'Chasse complète, bravo ! (les 4 jetons de la chasse sont déjà gagnés pendant cette visite)',
  'chasse.nouvelle': 'Nouvelle chasse',

  // Carte postale
  'carte.titre': 'Carte postale',
  'carte.aide':
    'Écrivez un petit mot (280 caractères au plus). Sans réseau, il attend dans la boîte d’envoi et part tout seul quand le réseau revient. Attention : les cartes sont visibles publiquement sur le site, n’y mettez ni nom de famille ni coordonnées.',
  'carte.champ': 'Votre carte postale',
  'carte.exemple': 'Coucou de sous la mer ! On a creusé le tunnel en famille…',
  'carte.compteur': ({ n, max }) => `${n} / ${max} caractères`,
  'carte.deposer': 'Déposer dans la boîte d’envoi',
  'carte.deposee': 'Carte déposée dans la boîte d’envoi.',
  'carte.boite': 'Boîte d’envoi',
  'carte.vide': 'Aucune carte pour l’instant.',
  'carte.attente': 'En attente du réseau',
  'carte.envoyee': 'Envoyée',
  'carte.locale': 'Gardée sur cet appareil',
  'carte.reseauCoupe': 'Pas de réseau pour l’instant : vos cartes partiront à la sortie du tunnel.',
}

const en = {
  'menu.intro':
    'Three activities to do together, without a network: everything happens on this device. Stay on board and follow the crew’s instructions.',
  'menu.titre': 'Choose an activity',
  'menu.jonction': 'The Breakthrough',
  'menu.jonctionAide': 'Two-team bilingual game: dig the tunnel until you meet.',
  'menu.chasse': 'Shuttle treasure hunt',
  'menu.chasseAide': '8 challenges to spot around you, in the shuttle.',
  'menu.carte': 'Postcard',
  'menu.carteAide': 'Write a short note: it will be sent on its own when the network is back.',
  retour: 'Back to the menu',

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
  'jonction.ecrire': 'Write a postcard',
  'jonction.plusDeQuestions': 'No new questions left: well done, you have seen them all!',

  'chasse.titre': 'Shuttle treasure hunt',
  'chasse.regles':
    'Find these 8 things around you, without leaving your seat. Bonus: say them in the other language too! +4 tokens for your first completed hunt.',
  'chasse.securite': 'Stay on board and follow the crew’s instructions.',
  'chasse.trouve': 'Found it!',
  'chasse.bonus': 'Said in the other language',
  'chasse.progression': ({ n, total, bonus }) => `${n} / ${total} found · ${bonus} bonus`,
  'chasse.complete': 'Hunt complete, well done! +4 tokens.',
  'chasse.dejaComplete':
    'Hunt complete, well done! (the 4 hunt tokens were already won during this visit)',
  'chasse.nouvelle': 'New hunt',

  'carte.titre': 'Postcard',
  'carte.aide':
    'Write a short note (280 characters max). Without a network, it waits in the outbox and is sent on its own when the network comes back. Note: postcards are publicly visible on the site, so do not include surnames or contact details.',
  'carte.champ': 'Your postcard',
  'carte.exemple': 'Hello from under the sea! We dug the tunnel as a family…',
  'carte.compteur': ({ n, max }) => `${n} / ${max} characters`,
  'carte.deposer': 'Put it in the outbox',
  'carte.deposee': 'Postcard put in the outbox.',
  'carte.boite': 'Outbox',
  'carte.vide': 'No postcards yet.',
  'carte.attente': 'Waiting for the network',
  'carte.envoyee': 'Sent',
  'carte.locale': 'Kept on this device',
  'carte.reseauCoupe': 'No network for now: your postcards will be sent when we leave the tunnel.',
}

export const TEXTES = { fr, en }
