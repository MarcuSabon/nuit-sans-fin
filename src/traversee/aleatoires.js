// Événements aléatoires de la traversée : de petites surprises entre les événements du
// scénario (toutes les 25 à 50 s en démo). Ils ne changent ni la langue, ni le réseau, ni le
// tunnel : ils amusent, et l'interface dit toujours que tout continue de marcher.
//
// Une seule carte à la fois : jamais pendant une annonce du scénario, ni pendant qu'un jeu
// est ouvert (l'événement attend sa fermeture). <MoteurTraversee> appelle ticAleatoire().
import { useSyncExternalStore } from 'react'
import { abonner as abonnerTraversee, fermerAnnonce, lireTraversee, secouer } from './moteur'

// Délai entre deux surprises, selon la vitesse de la traversée (ms).
const DELAIS = {
  demo: [25_000, 50_000],
  reelle: [120_000, 300_000],
}
export const DUREE_POISSONS = 7000
export const DUREE_ECLAIRAGE = 5000

// Répliques du conducteur (une au hasard à chaque annonce).
export const ANNONCES_CONDUCTEUR = [
  {
    fr: 'Ici votre conducteur : les poissons à gauche vous saluent. Merci de ne pas leur répondre en morse sur les vitres.',
    en: 'This is your driver speaking: the fish on the left say hello. Please do not reply in Morse code on the windows.',
  },
  {
    fr: 'Petit rappel : il est interdit de creuser un deuxième tunnel avec sa petite cuillère.',
    en: 'A quick reminder: digging a second tunnel with your teaspoon is not allowed.',
  },
  {
    fr: 'Nous traversons la partie la plus mouillée de la Manche. Heureusement, nous sommes dessous.',
    en: 'We are now crossing the wettest part of the Channel. Luckily, we are underneath it.',
  },
  {
    fr: 'Si vous entendez un bruit bizarre, c’est la roulette du casino. Ou mon ventre. Surtout mon ventre.',
    en: 'If you hear a strange noise, it is the casino roulette wheel. Or my stomach. Mostly my stomach.',
  },
  {
    fr: 'Le conducteur n’a toujours pas croisé de sous-marin. Il garde espoir.',
    en: 'Your driver has still not met a single submarine. Still hopeful.',
  },
  {
    fr: 'Objets trouvés : un parapluie, une baguette et un accent français. Merci de les réclamer à l’arrivée.',
    en: 'Lost property: one umbrella, one baguette and one French accent. Please collect them on arrival.',
  },
  {
    fr: 'Pour votre confort, la mer restera au-dessus de nous pendant tout le trajet.',
    en: 'For your comfort, the sea will stay above us for the whole journey.',
  },
]

// Devinettes du chariot de friandises : trois choix, `bonne` est l'index de la bonne réponse.
export const DEVINETTES = [
  {
    fr: {
      question: 'Le tunnel sous la Manche a ouvert en…',
      choix: ['1894', '1994', '2024'],
      explication: 'Il a été inauguré en 1994.',
    },
    en: {
      question: 'The Channel Tunnel opened in…',
      choix: ['1894', '1994', '2024'],
      explication: 'It was opened in 1994.',
    },
    bonne: 1,
  },
  {
    fr: {
      question: 'Combien de kilomètres du tunnel passent sous la mer ?',
      choix: ['Environ 3 km', 'Environ 38 km', 'Environ 380 km'],
      explication: 'Environ 38 km sous la mer, sur 50 km de tunnel.',
    },
    en: {
      question: 'How many kilometres of the tunnel run under the sea?',
      choix: ['About 3 km', 'About 38 km', 'About 380 km'],
      explication: 'About 38 km under the sea, out of 50 km of tunnel.',
    },
    bonne: 1,
  },
  {
    fr: {
      question: 'Qu’est-ce qui a des dents mais ne mord jamais ?',
      choix: ['Un requin', 'Un peigne', 'Une baguette'],
      explication: 'Un peigne ! (La baguette, elle, se fait mordre.)',
    },
    en: {
      question: 'What has teeth but never bites?',
      choix: ['A shark', 'A comb', 'A baguette'],
      explication: 'A comb! (The baguette gets bitten instead.)',
    },
    bonne: 1,
  },
  {
    fr: {
      question: 'Plus on m’enlève de morceaux, plus je deviens grand. Qui suis-je ?',
      choix: ['Un trou', 'Un gâteau', 'Un train'],
      explication: 'Un trou ! Comme un tunnel, d’ailleurs.',
    },
    en: {
      question: 'The more you take away from me, the bigger I get. What am I?',
      choix: ['A hole', 'A cake', 'A train'],
      explication: 'A hole! Just like a tunnel.',
    },
    bonne: 0,
  },
]

export const EVENEMENTS_ALEATOIRES = {
  tremblement: {
    symbole: '🌊',
    fr: {
      titre: 'Tremblement marin',
      texte: 'Le train vibre un peu, l’écran aussi. Rien n’est perdu : continue de jouer.',
    },
    en: {
      titre: 'Sea tremor',
      texte: 'The train shakes a little, and so does the screen. Nothing is lost: keep playing.',
    },
  },
  poissons: {
    symbole: '🐟',
    fr: {
      titre: 'Banc de poissons',
      texte: 'Des poissons nagent au-dessus du tunnel : regarde la mini-navette, sous la carte !',
    },
    en: {
      titre: 'School of fish',
      texte: 'Fish are swimming above the tunnel: look at the mini shuttle, under the map!',
    },
  },
  eclairage: {
    symbole: '💡',
    fr: {
      titre: 'Éclairage de secours',
      texte: 'Les lumières de la salle baissent un instant, puis reviennent. Tout marche.',
    },
    en: {
      titre: 'Emergency lighting',
      texte: 'The room lights dim for a moment, then come back. Everything works.',
    },
  },
  conducteur: {
    symbole: '📢',
    fr: { titre: 'Annonce du conducteur' },
    en: { titre: 'Message from the driver' },
  },
  friandises: {
    symbole: '🍬',
    action: 'devinette',
    fr: {
      titre: 'Chariot de friandises',
      texte: 'Une devinette, et un jeton si tu trouves !',
    },
    en: {
      titre: 'Snack trolley',
      texte: 'A riddle, and a token if you get it right!',
    },
  },
  pression: {
    symbole: '👂',
    fr: {
      titre: 'Pression sous la mer',
      texte: 'Avalez pour déboucher vos oreilles ! (Bâiller marche aussi, et c’est contagieux.)',
    },
    en: {
      titre: 'Pressure under the sea',
      texte: 'Swallow to pop your ears! (Yawning works too, and it is contagious.)',
    },
  },
}

export const IDS_ALEATOIRES = Object.keys(EVENEMENTS_ALEATOIRES)

let etat = {
  courant: null, // { id, n, variante, reponse } — la carte affichée (ou en attente d'un jeu)
  prochainA: 0, // horodatage de la prochaine surprise (0 = à planifier)
  poissonsJusqua: 0,
  eclairageDepuis: 0,
}
let compteur = 0
let dernier = null
const abonnes = new Set()

function mettreAJour(changements) {
  etat = { ...etat, ...changements }
  abonnes.forEach((f) => f())
}

export const lireAleatoires = () => etat

export function abonner(f) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

const auHasard = (n) => Math.floor(Math.random() * n)

function planifier(maintenant = Date.now()) {
  const [min, max] = DELAIS[lireTraversee().vitesse] ?? DELAIS.demo
  return maintenant + min + Math.random() * (max - min)
}

// Un jeu (ou une conversation) est ouvert : la surprise attend.
export const jeuOuvert = () =>
  typeof document !== 'undefined' && Boolean(document.querySelector('dialog.panneau-machine[open]'))

// Autre chose occupe l'écran (le tableau à palettes, par exemple) : on attend aussi.
const occupes = new Set()
export function occuper(cle, oui) {
  if (oui) occupes.add(cle)
  else occupes.delete(cle)
}

/** Déclenche une surprise (au hasard si id n'est pas donné). */
export function declencherAleatoire(id) {
  let choisi = EVENEMENTS_ALEATOIRES[id] ? id : null
  if (!choisi) {
    const possibles = IDS_ALEATOIRES.filter((x) => x !== dernier)
    choisi = possibles[auHasard(possibles.length)]
  }
  dernier = choisi
  compteur += 1
  // Une surprise demandée (tableau de bord) passe devant l'annonce du scénario affichée.
  fermerAnnonce()
  const maintenant = Date.now()
  const variante =
    choisi === 'conducteur'
      ? auHasard(ANNONCES_CONDUCTEUR.length)
      : choisi === 'friandises'
        ? auHasard(DEVINETTES.length)
        : 0
  const changements = { courant: { id: choisi, n: compteur, variante, reponse: null } }
  if (choisi === 'tremblement') secouer()
  if (choisi === 'poissons') changements.poissonsJusqua = maintenant + DUREE_POISSONS
  if (choisi === 'eclairage') changements.eclairageDepuis = maintenant
  mettreAJour(changements)
}

export function repondreDevinette(index) {
  if (etat.courant?.id !== 'friandises' || etat.courant.reponse !== null) return false
  mettreAJour({ courant: { ...etat.courant, reponse: index } })
  return DEVINETTES[etat.courant.variante].bonne === index
}

export function fermerAleatoire() {
  if (etat.courant) mettreAJour({ courant: null, prochainA: planifier() })
}

// Appelée toutes les 500 ms pendant une traversée (pas en pause).
export function ticAleatoire() {
  const traversee = lireTraversee()
  if (!traversee.active || traversee.pauseDepuis) return
  const maintenant = Date.now()
  if (!etat.prochainA) {
    mettreAJour({ prochainA: planifier(maintenant) })
    return
  }
  if (maintenant < etat.prochainA || etat.courant || traversee.annonce) return
  if (jeuOuvert() || occupes.size) return
  declencherAleatoire()
}

// Une annonce du scénario remplace une surprise en cours (sauf une devinette pas encore
// répondue, qui attendra) ; une traversée terminée efface tout.
if (typeof window !== 'undefined') {
  let annonceAvant = lireTraversee().annonce?.n
  abonnerTraversee(() => {
    const traversee = lireTraversee()
    if (!traversee.active && etat.prochainA) {
      mettreAJour({ prochainA: 0 })
    }
    const n = traversee.annonce?.n
    if (n !== annonceAvant) {
      annonceAvant = n
      const c = etat.courant
      if (n && c && !(c.id === 'friandises' && c.reponse === null)) mettreAJour({ courant: null })
    }
  })
}

/**
 * Surprises de la traversée : { courant, poissonsJusqua, eclairageDepuis, ... }
 */
export function useAleatoires() {
  return useSyncExternalStore(abonner, lireAleatoires)
}
