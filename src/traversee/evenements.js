// Événements de la traversée : ce qu'ils changent (effets) et ce qu'on en dit au visiteur.
// Chaque texte dit CE QUI CHANGE et CE QUI CONTINUE DE MARCHER, lisible par un enfant de 8 ans.
//
// effets : { langue: 'fr'|'en', tunnel: bool, reseau: 'normal'|'faible'|'coupe', remous: true }
// bilingue : la carte affiche les deux langues (changement de langue).
// tableau : la langue change par le tableau à palettes (TableauPalettes.jsx), sans carte.
// action : 'famille' → la carte propose « Jouer en famille » / « Plus tard ».

export const EVENEMENTS = {
  embarquement: {
    symbole: '🚆',
    effets: { tunnel: false, reseau: 'normal' },
    fr: {
      titre: 'En voiture !',
      texte:
        'La navette quitte Coquelles pour Folkestone : environ 35 minutes sous la Manche. Le casino marche même sans réseau.',
    },
    en: {
      titre: 'All aboard!',
      texte:
        'The shuttle leaves Coquelles for Folkestone: about 35 minutes under the Channel. The casino works even without a network.',
    },
  },
  'embarquement-retour': {
    symbole: '🚆',
    effets: { tunnel: false, reseau: 'normal' },
    fr: {
      titre: 'En voiture pour le retour !',
      texte:
        'La navette quitte Folkestone pour Coquelles : environ 35 minutes sous la Manche. Le casino marche même sans réseau.',
    },
    en: {
      titre: 'All aboard for the way back!',
      texte:
        'The shuttle leaves Folkestone for Coquelles: about 35 minutes under the Channel. The casino works even without a network.',
    },
  },
  'controle-uk': {
    symbole: '🛂',
    effets: {},
    fr: {
      titre: 'Contrôle britannique',
      texte:
        'Les douaniers britanniques vérifient les passeports ici, à Coquelles, avant le départ. L’écran passera en anglais au milieu du tunnel, à la frontière.',
    },
    en: {
      titre: 'UK border control',
      texte:
        'British officers check passports here in Coquelles, before departure. The screen will switch to English in the middle of the tunnel, at the border.',
    },
  },
  'controle-fr': {
    symbole: '🛂',
    effets: {},
    fr: {
      titre: 'Contrôle français',
      texte:
        'Les policiers français vérifient les passeports ici, à Folkestone, avant le départ. Rien ne change à l’écran : tout continue de marcher.',
    },
    en: {
      titre: 'French border control',
      texte:
        'French officers check passports here in Folkestone, before departure. Nothing changes on screen: everything keeps working.',
    },
  },
  'entree-tunnel': {
    symbole: '🌑',
    effets: { tunnel: true, reseau: 'faible' },
    fr: {
      titre: 'Entrée dans le tunnel',
      texte:
        'L’écran passe en mode sombre pour reposer les yeux. Le réseau devient faible, mais tous les jeux du casino continuent de marcher.',
    },
    en: {
      titre: 'Into the tunnel',
      texte:
        'The screen turns dark to rest your eyes. The network gets weak, but every game in the casino keeps working.',
    },
  },
  coupure: {
    symbole: '📵',
    effets: { reseau: 'coupe' },
    fr: {
      titre: 'Plus de réseau',
      texte:
        'Sous la mer, internet est coupé. Pas de panique : le casino, tes jetons et les jeux en famille marchent sans réseau. Tes cartes postales attendront la sortie.',
    },
    en: {
      titre: 'No more network',
      texte:
        'Under the sea, the internet is cut off. Don’t worry: the casino, your tokens and the family games work offline. Your postcards will wait until we come out.',
    },
  },
  'reseau-faible': {
    symbole: '🐢',
    effets: { reseau: 'faible' },
    fr: {
      titre: 'Réseau faible',
      texte:
        'Internet est très lent. Le casino marche quand même : seules les cartes postales mettent plus de temps à partir.',
    },
    en: {
      titre: 'Weak network',
      texte:
        'The internet is very slow. The casino still works: only postcards take longer to send.',
    },
  },
  remous: {
    symbole: '🌊',
    effets: { remous: true },
    fr: {
      titre: 'Petits remous',
      texte: 'Le train bouge un peu, l’écran aussi. Rien n’est perdu : tu peux continuer à jouer.',
    },
    en: {
      titre: 'A little bumpy',
      texte: 'The train shakes a little, and so does the screen. Nothing is lost: keep playing.',
    },
  },
  'pause-famille': {
    symbole: '🎲',
    effets: {},
    action: 'famille',
    fr: {
      titre: 'Pause en famille',
      texte:
        'C’est le moment de jouer ensemble : un jeu à deux équipes, une chasse au trésor dans la navette ou une carte postale. Tout marche sans réseau.',
    },
    en: {
      titre: 'Family break',
      texte:
        'Time to play together: a two-team game, a treasure hunt in the shuttle or a postcard. Everything works offline.',
    },
  },
  'frontiere-uk': {
    symbole: '🇬🇧',
    effets: { langue: 'en' },
    tableau: true, // le tableau à palettes change la langue et fait l'annonce
    bilingue: true,
    fr: {
      titre: 'Frontière sous la mer',
      texte:
        'Tu passes la frontière, au milieu de la Manche : l’écran passe en anglais. Le bouton « Français » en haut le remet en français. Au Royaume-Uni, il est une heure de moins !',
    },
    en: {
      titre: 'Border under the sea',
      texte:
        'You are crossing the border in the middle of the Channel: the screen switches to English. The “Français” button at the top switches it back. In the UK it is one hour earlier!',
    },
  },
  'retour-fr': {
    symbole: '🇫🇷',
    effets: { langue: 'fr' },
    tableau: true,
    bilingue: true,
    fr: {
      titre: 'Retour côté français',
      texte:
        'Tu passes la frontière sous la mer : l’écran repasse en français. En France, il est une heure de plus : avance ta montre !',
    },
    en: {
      titre: 'Back on the French side',
      texte:
        'You are crossing the border under the sea: the screen switches back to French. In France it is one hour later: put your watch forward!',
    },
  },
  'sortie-tunnel': {
    symbole: '☀️',
    effets: { tunnel: false, reseau: 'faible' },
    fr: {
      titre: 'Sortie du tunnel',
      texte:
        'Retour à la lumière : l’écran reprend ses couleurs. Le réseau revient doucement, le casino marche toujours.',
    },
    en: {
      titre: 'Out of the tunnel',
      texte:
        'Back into daylight: the screen gets its colours back. The network is slowly coming back, the casino still works.',
    },
  },
  'reseau-retrouve': {
    symbole: '📶',
    effets: { reseau: 'normal' },
    fr: {
      titre: 'Réseau retrouvé',
      texte: 'Internet est revenu : les cartes postales en attente partent toutes seules.',
    },
    en: {
      titre: 'Network is back',
      texte: 'The internet is back: postcards waiting to be sent go off on their own.',
    },
  },
  'arrivee-uk': {
    symbole: '🏁',
    effets: { tunnel: false },
    fr: {
      titre: 'Bienvenue à Folkestone !',
      texte:
        'Fin de la traversée. Au Royaume-Uni, on roule à gauche ! Le casino reste ouvert, avec ou sans réseau.',
    },
    en: {
      titre: 'Welcome to Folkestone!',
      texte:
        'End of the crossing. In the UK, people drive on the left! The casino stays open, with or without a network.',
    },
  },
  'arrivee-fr': {
    symbole: '🏁',
    effets: { tunnel: false },
    fr: {
      titre: 'Bienvenue à Coquelles !',
      texte:
        'Fin de la traversée. En France, on roule à droite ! Le casino reste ouvert, avec ou sans réseau.',
    },
    en: {
      titre: 'Welcome to Coquelles!',
      texte:
        'End of the crossing. In France, people drive on the right! The casino stays open, with or without a network.',
    },
  },
}

// Boutons manuels du tableau de bord (le jury peut tout montrer en une minute).
export const EVENEMENTS_MANUELS = [
  'remous',
  'entree-tunnel',
  'sortie-tunnel',
  'frontiere-uk',
  'retour-fr',
  'pause-famille',
  'coupure',
  'reseau-faible',
  'reseau-retrouve',
]

export const texteEvenement = (id, langue) => EVENEMENTS[id]?.[langue] ?? EVENEMENTS[id]?.fr
