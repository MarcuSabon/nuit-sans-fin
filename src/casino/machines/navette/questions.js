// Questions de « La Jonction », générées sans répétition, entièrement hors ligne.
// Défi croisé : l'équipe France répond en anglais, la Team UK en français.
//
// Une question : {
//   cle, type,
//   question: { fr, en },  // affichée dans la langue de l'AUTRE équipe (langue du défi)
//   indice:   { fr, en },  // « Indice : voir dans ma langue » (langue de l'équipe)
//   choix: [{ fr, en }],   // réponses, affichées dans la langue du défi
//   indiceChoix: bool,     // l'indice traduit aussi les réponses (culture, inventions)
//   bonne: index, savais: { fr, en }, inventions?: [id],
//   illustration?: emoji      // affiché en grand au-dessus des réponses (vocabulaire)
// }
import { INVENTIONS } from '../../../data/inventions.js'
import { inventionTraduite } from '../../../i18n/contenus.js'

const VOCABULAIRE = [
  ['🍎', 'une pomme', 'an apple'],
  ['🚆', 'un train', 'a train'],
  ['🐟', 'un poisson', 'a fish'],
  ['🌊', 'la mer', 'the sea'],
  ['🚗', 'une voiture', 'a car'],
  ['🐶', 'un chien', 'a dog'],
  ['🐱', 'un chat', 'a cat'],
  ['☀️', 'le soleil', 'the sun'],
  ['🌧️', 'la pluie', 'the rain'],
  ['📖', 'un livre', 'a book'],
  ['🧀', 'du fromage', 'cheese'],
  ['🥖', 'du pain', 'bread'],
  ['🏠', 'une maison', 'a house'],
  ['⭐', 'une étoile', 'a star'],
  ['🎒', 'un sac à dos', 'a backpack'],
  ['🚢', 'un bateau', 'a boat'],
  ['🐑', 'un mouton', 'a sheep'],
  ['🍓', 'une fraise', 'a strawberry'],
  ['🔑', 'une clé', 'a key'],
  ['🌙', 'la lune', 'the moon'],
].map(([emoji, fr, en]) => ({ emoji, fr, en }))

const PHRASES = [
  ['Où sont les toilettes ?', 'Where are the toilets?'],
  ['J’ai faim.', 'I’m hungry.'],
  ['Combien ça coûte ?', 'How much is it?'],
  ['Je ne comprends pas.', 'I don’t understand.'],
  ['Pouvez-vous m’aider, s’il vous plaît ?', 'Can you help me, please?'],
  ['Bon voyage !', 'Have a good trip!'],
  ['Merci beaucoup.', 'Thank you very much.'],
  ['À quelle heure part le train ?', 'What time does the train leave?'],
  ['Il fait beau aujourd’hui.', 'The weather is nice today.'],
  ['Nous allons à Londres.', 'We are going to London.'],
  ['Excusez-moi.', 'Excuse me.'],
  ['J’ai soif.', 'I’m thirsty.'],
].map(([fr, en]) => ({ fr, en }))

// Culture de la traversée. niveau : 'tous' ou 'grands'. La bonne réponse est la première.
const CULTURE = [
  {
    cle: 'ouverture',
    niveau: 'tous',
    fr: ['En quelle année le tunnel sous la Manche a-t-il ouvert ?', ['1994', '1964', '2004']],
    en: ['In what year did the Channel Tunnel open?', ['1994', '1964', '2004']],
    savais: [
      'Le tunnel a été inauguré en mai 1994 par la reine Élisabeth II et le président François Mitterrand.',
      'The tunnel was opened in May 1994 by Queen Elizabeth II and President François Mitterrand.',
    ],
  },
  {
    cle: 'longueur',
    niveau: 'tous',
    fr: ['Quelle est la longueur du tunnel ?', ['Environ 50 km', 'Environ 5 km', 'Environ 500 km']],
    en: ['How long is the tunnel?', ['About 50 km', 'About 5 km', 'About 500 km']],
    savais: [
      'Il mesure environ 50 km, dont environ 38 km sous la mer : aucun autre tunnel au monde n’a une si longue partie sous la mer.',
      'It is about 50 km long, about 38 km of it under the sea: no other tunnel in the world has such a long undersea section.',
    ],
  },
  {
    cle: 'sous-la-mer',
    niveau: 'grands',
    fr: [
      'Combien de kilomètres du tunnel passent sous la mer ?',
      ['Environ 38 km', 'Environ 8 km', 'Environ 80 km'],
    ],
    en: [
      'How many kilometres of the tunnel are under the sea?',
      ['About 38 km', 'About 8 km', 'About 80 km'],
    ],
    savais: [
      'Environ 38 des 50 km sont sous la Manche ; le reste passe sous la terre, en France et en Angleterre.',
      'About 38 of the 50 km are under the Channel; the rest runs under land, in France and in England.',
    ],
  },
  {
    cle: 'trois-tunnels',
    niveau: 'tous',
    fr: ['Combien de tunnels y a-t-il en réalité sous la Manche ?', ['3', '1', '2']],
    en: ['How many tunnels are there really under the Channel?', ['3', '1', '2']],
    savais: [
      'Deux tunnels pour les trains (un dans chaque sens) et, au milieu, un tunnel de service pour l’entretien et les secours.',
      'Two rail tunnels (one in each direction) and, in the middle, a service tunnel for maintenance and emergencies.',
    ],
  },
  {
    cle: 'duree',
    niveau: 'tous',
    fr: [
      'Combien de temps dure la traversée en navette ?',
      ['Environ 35 minutes', 'Environ 3 heures', 'Environ 5 minutes'],
    ],
    en: [
      'How long does the shuttle crossing take?',
      ['About 35 minutes', 'About 3 hours', 'About 5 minutes'],
    ],
    savais: [
      'Environ 35 minutes de Coquelles à Folkestone : bien plus rapide que le bateau.',
      'About 35 minutes from Coquelles to Folkestone: much faster than the ferry.',
    ],
  },
  {
    cle: 'gauche',
    niveau: 'tous',
    fr: [
      'Au Royaume-Uni, de quel côté de la route roule-t-on ?',
      ['À gauche', 'À droite', 'Au milieu'],
    ],
    en: [
      'In the UK, which side of the road do people drive on?',
      ['On the left', 'On the right', 'In the middle'],
    ],
    savais: [
      'Au Royaume-Uni, on roule à gauche : en sortant de la navette, prudence aux carrefours !',
      'In the UK, people drive on the left: take care at junctions when you leave the shuttle!',
    ],
  },
  {
    cle: 'heure',
    niveau: 'tous',
    fr: [
      'Quand il est 15 h en France, quelle heure est-il au Royaume-Uni ?',
      ['14 h', '16 h', '15 h'],
    ],
    en: ['When it is 3 pm in France, what time is it in the UK?', ['2 pm', '4 pm', '3 pm']],
    savais: [
      'Le Royaume-Uni a une heure de moins que la France, toute l’année.',
      'The UK is one hour behind France, all year round.',
    ],
  },
  {
    cle: 'monnaie',
    niveau: 'tous',
    fr: ['Quelle est la monnaie du Royaume-Uni ?', ['La livre sterling', 'L’euro', 'Le dollar']],
    en: ['What is the currency of the UK?', ['The pound sterling', 'The euro', 'The dollar']],
    savais: [
      'Au Royaume-Uni, on paie en livres sterling (£), pas en euros.',
      'In the UK, people pay in pounds sterling (£), not in euros.',
    ],
  },
  {
    cle: 'channel',
    niveau: 'tous',
    fr: [
      'Comment les Britanniques appellent-ils la Manche ?',
      ['The English Channel', 'The French Sea', 'The Big Blue'],
    ],
    en: [
      'What do the British call « la Manche »?',
      ['The English Channel', 'The French Sea', 'The Big Blue'],
    ],
    savais: [
      'La Manche se dit « The English Channel » en anglais. « Manche » veut aussi dire « sleeve » : la mer a la forme d’une manche !',
      'The English Channel is called « La Manche » in French, which also means “sleeve”: the sea is shaped like one!',
    ],
  },
  {
    cle: 'capitale',
    niveau: 'tous',
    fr: ['Quelle est la capitale du Royaume-Uni ?', ['Londres', 'Douvres', 'Folkestone']],
    en: ['What is the capital of the United Kingdom?', ['London', 'Dover', 'Folkestone']],
    savais: [
      'Londres est la capitale du Royaume-Uni, et Paris celle de la France.',
      'London is the capital of the United Kingdom, and Paris the capital of France.',
    ],
  },
  {
    cle: 'navette',
    niveau: 'tous',
    fr: [
      'Dans la navette, où restent les passagers qui voyagent en voiture ?',
      ['Dans leur voiture', 'Sur le toit du train', 'Dans la cabine du conducteur'],
    ],
    en: [
      'On the shuttle, where do passengers travelling by car stay?',
      ['In their car', 'On the roof of the train', 'In the driver’s cab'],
    ],
    savais: [
      'Les voitures montent dans des wagons et les passagers restent avec elles pendant toute la traversée.',
      'Cars drive into the carriages and passengers stay with them for the whole crossing.',
    ],
  },
  {
    cle: 'jonction',
    niveau: 'grands',
    fr: [
      'En quelle année les ouvriers français et britanniques se sont-ils rejoints sous la mer ?',
      ['1990', '1970', '2000'],
    ],
    en: [
      'In what year did the French and British workers meet under the sea?',
      ['1990', '1970', '2000'],
    ],
    savais: [
      'Le 1er décembre 1990, un ouvrier français et un ouvrier britannique se sont serré la main à travers le trou : c’était la jonction !',
      'On 1 December 1990, a French worker and a British worker shook hands through the hole: the breakthrough!',
    ],
  },
  {
    cle: 'tunneliers',
    niveau: 'grands',
    fr: [
      'Comment s’appellent les énormes machines qui ont creusé le tunnel ?',
      ['Des tunneliers', 'Des grues', 'Des bulldozers'],
    ],
    en: [
      'What are the giant machines that dug the tunnel called?',
      ['Tunnel boring machines', 'Cranes', 'Bulldozers'],
    ],
    savais: [
      'Onze tunneliers ont creusé le tunnel, en partant des deux côtés de la mer à la fois.',
      'Eleven tunnel boring machines dug the tunnel, starting from both sides of the sea at once.',
    ],
  },
  {
    cle: 'craie',
    niveau: 'grands',
    fr: [
      'Dans quelle roche le tunnel a-t-il surtout été creusé ?',
      ['La craie', 'Le granit', 'Le sable'],
    ],
    en: ['What kind of rock was the tunnel mostly dug through?', ['Chalk', 'Granite', 'Sand']],
    savais: [
      'Une couche de craie marneuse, assez tendre à creuser et qui laisse peu passer l’eau.',
      'A layer of chalk marl, soft enough to dig and quite watertight.',
    ],
  },
]

// --- Outils ---------------------------------------------------------------------------

function melanger(liste, hasard) {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i -= 1) {
    const j = Math.floor(hasard() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

// Place la bonne réponse (index 0 de `options`) au hasard parmi les choix.
function avecChoixMelanges(options, hasard) {
  const ordre = melanger(
    options.map((_, i) => i),
    hasard,
  )
  return { choix: ordre.map((i) => options[i]), bonne: ordre.indexOf(0) }
}

// --- Générateurs par type ---------------------------------------------------------------

function vocabulaire(item, hasard) {
  const autres = melanger(
    VOCABULAIRE.filter((v) => v !== item),
    hasard,
  ).slice(0, 2)
  const { choix, bonne } = avecChoixMelanges(
    [item, ...autres].map(({ fr, en }) => ({ fr, en })),
    hasard,
  )
  return {
    cle: `vocabulaire:${item.en}`,
    type: 'vocabulaire',
    question: { fr: 'Qu’est-ce que c’est ?', en: 'What is this?' },
    illustration: item.emoji,
    indice: {
      fr: `Comment dit-on ${item.emoji} en anglais ?`,
      en: `What is ${item.emoji} called in French?`,
    },
    choix,
    bonne,
    indiceChoix: false,
    savais: {
      fr: `${item.emoji} se dit « ${item.fr} » en français et « ${item.en} » en anglais.`,
      en: `${item.emoji} is “${item.en}” in English and “${item.fr}” in French.`,
    },
  }
}

function phrase(item, hasard) {
  const autres = melanger(
    PHRASES.filter((p) => p !== item),
    hasard,
  ).slice(0, 2)
  const { choix, bonne } = avecChoixMelanges([item, ...autres], hasard)
  return {
    cle: `phrase:${item.en}`,
    type: 'phrase',
    question: {
      fr: `Quelle phrase veut dire “${item.en}” ?`,
      en: `Which sentence means « ${item.fr} »?`,
    },
    indice: {
      fr: `Quelle phrase anglaise veut dire « ${item.fr} » ?`,
      en: `Which French sentence means “${item.en}”?`,
    },
    choix,
    bonne,
    indiceChoix: false,
    savais: {
      fr: `« ${item.fr} » se dit “${item.en}” en anglais.`,
      en: `“${item.en}” is « ${item.fr} » in French.`,
    },
  }
}

function culture(item, hasard) {
  const options = item.fr[1].map((fr, i) => ({ fr, en: item.en[1][i] }))
  const { choix, bonne } = avecChoixMelanges(options, hasard)
  const question = { fr: item.fr[0], en: item.en[0] }
  return {
    cle: `culture:${item.cle}`,
    type: 'culture',
    question,
    indice: question,
    choix,
    bonne,
    indiceChoix: true,
    savais: { fr: item.savais[0], en: item.savais[1] },
  }
}

// « Laquelle est la plus ancienne ? » avec les inventions du musée.
// Petits : 2 inventions très espacées dans le temps. Grands : 3 inventions.
function inventions(niveau, hasard) {
  const datees = INVENTIONS.filter((inv) => Number.isFinite(inv.annee))
  let tirage
  if (niveau === 'petits') {
    const essais = Array.from({ length: 12 }, () => melanger(datees, hasard).slice(0, 2))
    tirage = essais.reduce((meilleur, paire) =>
      Math.abs(paire[0].annee - paire[1].annee) > Math.abs(meilleur[0].annee - meilleur[1].annee)
        ? paire
        : meilleur,
    )
  } else {
    tirage = []
    for (const inv of melanger(datees, hasard)) {
      if (!tirage.some((t) => t.annee === inv.annee)) tirage.push(inv)
      if (tirage.length === 3) break
    }
  }
  if (tirage.length < 2 || tirage[0].annee === tirage[1].annee) return null
  const plusAncienne = tirage.reduce((a, b) => (b.annee < a.annee ? b : a))
  const ordonnees = [plusAncienne, ...tirage.filter((inv) => inv !== plusAncienne)]
  const enFr = ordonnees.map((inv) => inventionTraduite(inv, 'fr'))
  const enEn = ordonnees.map((inv) => inventionTraduite(inv, 'en'))
  const melange = avecChoixMelanges(
    ordonnees.map((inv, i) => ({ fr: enFr[i].nom.texte, en: enEn[i].nom.texte, id: inv.id })),
    hasard,
  )
  const question = { fr: 'Laquelle est la plus ancienne ?', en: 'Which one is the oldest?' }
  const parAnnee = [...ordonnees].sort((a, b) => a.annee - b.annee)
  const liste = (langue) =>
    parAnnee
      .map((inv) => {
        const t = inventionTraduite(inv, langue)
        return langue === 'fr' ? `${t.nom.texte} : ${t.annee}` : `${t.nom.texte}: ${t.annee}`
      })
      .join(langue === 'fr' ? ' ; ' : '; ')
  return {
    cle: `inventions:${tirage
      .map((inv) => inv.id)
      .sort()
      .join('+')}`,
    type: 'inventions',
    question,
    indice: question,
    ...melange,
    indiceChoix: true,
    inventions: tirage.map((inv) => inv.id),
    savais: {
      fr: `Du plus ancien au plus récent : ${liste('fr')}.`,
      en: `From oldest to newest: ${liste('en')}.`,
    },
  }
}

// --- Générateur sans répétition -------------------------------------------------------

const POIDS = {
  petits: { vocabulaire: 4, culture: 3, inventions: 2 },
  grands: { vocabulaire: 2, phrase: 3, culture: 3, inventions: 2 },
}

/**
 * const generateur = creerGenerateur('petits' | 'grands')
 * generateur.suivante() → une question jamais posée dans cette partie.
 */
export function creerGenerateur(niveau, hasard = Math.random) {
  const posees = new Set()
  const vocab = melanger(VOCABULAIRE, hasard)
  const phrases = melanger(PHRASES, hasard)
  const cultures = melanger(
    CULTURE.filter((c) => niveau === 'grands' || c.niveau === 'tous'),
    hasard,
  )

  const sources = {
    vocabulaire: () => vocab.length && vocabulaire(vocab.pop(), hasard),
    phrase: () => phrases.length && phrase(phrases.pop(), hasard),
    culture: () => cultures.length && culture(cultures.pop(), hasard),
    inventions: () => {
      for (let i = 0; i < 20; i += 1) {
        const q = inventions(niveau, hasard)
        if (q && !posees.has(q.cle)) return q
      }
      return null
    },
  }

  return {
    suivante() {
      const poids = POIDS[niveau] ?? POIDS.petits
      const types = Object.keys(poids)
      // Tirage pondéré du type, puis repli sur les autres types si celui-ci est épuisé.
      let reste = hasard() * types.reduce((s, t) => s + poids[t], 0)
      const premier = types.find((t) => (reste -= poids[t]) <= 0) ?? types[0]
      for (const type of [premier, ...melanger(types, hasard)]) {
        const q = sources[type]?.()
        if (q && !posees.has(q.cle)) {
          posees.add(q.cle)
          return q
        }
      }
      return null
    },
  }
}
