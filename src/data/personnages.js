// Ce que disent les personnages du casino (rôle `contenu`). Leur place est dans src/casino/plan.js.
//
// actions possibles (affichées sous les répliques) :
//   '<id>'    : id d'une machine du registre (ex. 'cartes') → bouton « Jouer à … »
//   'visite'  : la liste des machines : « Suis-moi » (guidage) ou « Directement » (téléportation)
//   'anecdote': une invention choisie par l'IA selon ta progression (src/ia)
//   'bilan'   : tes jetons et tes découvertes

export const DIALOGUES = {
  claire: {
    role: "Hôtesse d'accueil",
    repliques: [
      'Bienvenue au Grand Palais, le casino-musée des réussites de l’Humanité, de 2006 à 2046 !',
      'Ici, rien ne s’achète : les jetons se gagnent en apprenant. Chaque machine fait ressurgir des souvenirs, réels ou venus du futur.',
      'Suis le tapis rouge, il fait le tour de toutes les salles. Ou dis-moi où tu veux aller : je t’y emmène, il suffit de suivre la ligne dorée au sol.',
    ],
    actions: ['visite'],
  },
  marc: {
    role: 'Croupier du Blackjack',
    repliques: [
      'Ma table est ouverte ! On y joue à « Plus tôt ou plus tard ? ».',
      'Je retourne une carte-invention, et tu paries : la suivante est-elle plus ancienne ou plus récente ?',
    ],
    actions: ['cartes'],
  },
  thomas: {
    role: 'Croupier du Blackjack',
    repliques: [
      'Ma table est fermée ce soir, je range les cartes.',
      'Va voir Marc, au fond de la salle : sa table est ouverte.',
    ],
  },
  lucas: {
    role: 'Croupier du Blackjack',
    repliques: [
      'Tu sais ce qu’on dit : au Grand Palais, la seule chose qu’on mise, c’est sa curiosité.',
      'Ma table ouvre bientôt. En attendant, celle de Marc t’attend.',
    ],
  },
  sofia: {
    role: 'Croupière de la Roulette',
    repliques: [
      'Faites vos jeux ! Ici, on mise sur une époque.',
      'La bille s’arrête sur une invention : si elle est de l’époque choisie, tu gagnes des jetons.',
    ],
    actions: ['roulette'],
  },
  hugo: {
    role: 'Croupier de la Roulette',
    repliques: [
      'Rien ne va plus… à ma table, elle est en entretien.',
      'Sofia tient la roulette ouverte, juste à côté.',
    ],
  },
  julian: {
    role: 'Barman',
    repliques: [
      'Ici, on ne sert pas d’alcool : on sert des souvenirs.',
      'Tiens, en voici un que je t’ai choisi. Notre IA regarde ce que tu as déjà découvert, et te sert surtout ce que tu ne connais pas encore.',
    ],
    actions: ['anecdote'],
  },
  garde: {
    role: 'Garde du salon VIP',
    repliques: [
      'Le salon VIP est ouvert à toutes et à tous : ici, les VIP sont les visiteurs curieux.',
      'La Roue de la fortune t’attend au fond. Elle choisit un thème du musée selon tes goûts.',
    ],
    actions: ['roue'],
  },
  directrice: {
    role: 'Directrice du casino',
    repliques: [
      'Bienvenue dans mon salon. Je garde un œil sur les souvenirs que tu as fait ressurgir.',
      'Voici où tu en es, et ce que je te conseille de découvrir ensuite.',
    ],
    actions: ['bilan', 'anecdote'],
  },
}
