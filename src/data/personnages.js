// Ce que disent les personnages du casino (rôle `contenu`). Leur place est dans src/casino/plan.js.
//
// actions possibles (affichées sous les répliques) :
//   '<id>'    : id d'une machine du registre (ex. 'cartes') → bouton « Jouer à … »
//   'visite'  : la liste des machines : « Suis-moi » (guidage) ou « Directement » (téléportation)
//   'anecdote': une invention choisie par l'IA selon ta progression (src/ia)
//   'bilan'   : tes jetons et tes découvertes
// en : traduction anglaise (rôle et répliques) ; sans elle, le français s'affiche (lang="fr").

/** Rôle et répliques d'un personnage dans la langue demandée : { role, repliques, lang }. */
export function dialogueTraduit(id, langue) {
  const d = DIALOGUES[id]
  if (!d) return null
  if (langue === 'en' && d.en) return { ...d, ...d.en, lang: undefined }
  return { ...d, lang: langue === 'fr' ? undefined : 'fr' }
}

export const DIALOGUES = {
  claire: {
    role: "Hôtesse d'accueil",
    repliques: [
      'Bienvenue au Grand Palais, le casino-musée des réussites de l’Humanité, de 2006 à 2046 !',
      'Ici, rien ne s’achète : les jetons se gagnent en apprenant. Chaque machine fait ressurgir des souvenirs, réels ou venus du futur.',
      'Suis le tapis rouge, il fait le tour de toutes les salles. Ou dis-moi où tu veux aller : je t’y emmène, il suffit de suivre la ligne dorée au sol.',
    ],
    actions: ['visite'],
    en: {
      role: 'Front desk host',
      repliques: [
        'Welcome to the Grand Palais, the casino-museum of humanity’s achievements, from 2006 to 2046!',
        'Nothing is for sale here: tokens are earned by learning. Each machine brings back memories, real ones or from the future.',
        'Follow the red carpet, it goes through every room. Or tell me where you want to go: I’ll take you there, just follow the golden line on the floor.',
      ],
    },
  },
  marc: {
    role: 'Croupier du Blackjack',
    repliques: [
      'Ma table est ouverte ! On y joue à « Plus tôt ou plus tard ? ».',
      'Je retourne une carte-invention, et tu paries : la suivante est-elle plus ancienne ou plus récente ?',
    ],
    actions: ['cartes'],
    en: {
      role: 'Blackjack dealer',
      repliques: [
        'My table is open! We play “Earlier or later?”.',
        'I turn over an invention card, and you bet: is the next one older or more recent?',
      ],
    },
  },
  thomas: {
    role: 'Croupier du Blackjack',
    repliques: [
      'Ma table est fermée ce soir, je range les cartes.',
      'Va voir Marc, au fond de la salle : sa table est ouverte.',
    ],
    en: {
      role: 'Blackjack dealer',
      repliques: [
        'My table is closed tonight, I’m putting the cards away.',
        'Go and see Marc, at the back of the room: his table is open.',
      ],
    },
  },
  lucas: {
    role: 'Croupier du Blackjack',
    repliques: [
      'Tu sais ce qu’on dit : au Grand Palais, la seule chose qu’on mise, c’est sa curiosité.',
      'Ma table ouvre bientôt. En attendant, celle de Marc t’attend.',
    ],
    en: {
      role: 'Blackjack dealer',
      repliques: [
        'You know what they say: at the Grand Palais, the only thing you bet is your curiosity.',
        'My table opens soon. Meanwhile, Marc’s table is waiting for you.',
      ],
    },
  },
  sofia: {
    role: 'Croupière de la Roulette',
    repliques: [
      'Faites vos jeux ! Ici, on mise sur une époque.',
      'La bille s’arrête sur une invention : si elle est de l’époque choisie, tu gagnes des jetons.',
    ],
    actions: ['roulette'],
    en: {
      role: 'Roulette dealer',
      repliques: [
        'Place your bets! Here, you bet on an era.',
        'The ball stops on an invention: if it comes from the era you chose, you win tokens.',
      ],
    },
  },
  hugo: {
    role: 'Croupier de la Roulette',
    repliques: [
      'Rien ne va plus… à ma table, elle est en entretien.',
      'Sofia tient la roulette ouverte, juste à côté.',
    ],
    en: {
      role: 'Roulette dealer',
      repliques: [
        'Rien ne va plus… my table is under maintenance.',
        'Sofia’s roulette is open, right next door.',
      ],
    },
  },
  julian: {
    role: 'Barman',
    repliques: [
      'Ici, on ne sert pas d’alcool : on sert des souvenirs.',
      'Tiens, en voici un que je t’ai choisi. Notre IA regarde ce que tu as déjà découvert, et te sert surtout ce que tu ne connais pas encore.',
    ],
    actions: ['anecdote'],
    en: {
      role: 'Bartender',
      repliques: [
        'We don’t serve alcohol here: we serve memories.',
        'Here, I picked one for you. Our AI looks at what you have already discovered and mostly serves what you don’t know yet.',
      ],
    },
  },
  garde: {
    role: 'Garde du salon VIP',
    repliques: [
      'Le salon VIP est ouvert à toutes et à tous : ici, les VIP sont les visiteurs curieux.',
      'La Roue de la fortune t’attend au fond. Elle choisit un thème du musée selon tes goûts.',
    ],
    actions: ['roue'],
    en: {
      role: 'VIP lounge guard',
      repliques: [
        'The VIP lounge is open to everyone: here, the VIPs are the curious visitors.',
        'The Wheel of Fortune is waiting at the back. It picks a museum theme based on your tastes.',
      ],
    },
  },
  directrice: {
    role: 'Directrice du casino',
    repliques: [
      'Bienvenue dans mon salon. Je garde un œil sur les souvenirs que tu as fait ressurgir.',
      'Voici où tu en es, et ce que je te conseille de découvrir ensuite.',
    ],
    actions: ['bilan', 'anecdote'],
    en: {
      role: 'Casino director',
      repliques: [
        'Welcome to my lounge. I keep an eye on the memories you have brought back.',
        'Here is where you stand, and what I suggest you discover next.',
      ],
    },
  },
}
