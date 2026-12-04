// Textes de l'arrivée en navette (interface, personnages, annonces), en FR et en EN.
// Utilisation : const { t } = useTraduction(TEXTES_ARRIVEE)

// Répliques des personnages : [fr, en]. La dernière réplique du douanier tamponne.
export const REPLIQUES = {
  agent: [
    [
      'Bonsoir ! La navette met 35 minutes pour passer sous la Manche. Juste le temps d’une partie de casino.',
      'Good evening! The shuttle takes 35 minutes to go under the Channel. Just enough time for a game at the casino.',
    ],
    [
      'Au milieu du tunnel, on passe la frontière : l’écran change de langue tout seul. Magique !',
      'Halfway through the tunnel, we cross the border: the screen switches language by itself. Magic!',
    ],
    [
      'Plus de réseau sous la mer ? Pas grave : tout le casino marche sur ton appareil. Même les jetons !',
      'No network under the sea? No problem: the whole casino runs on your device. Even the tokens!',
    ],
  ],
  douanier: [
    [
      'Good evening ! Contrôle britannique : oui, ici, en France. On vérifie avant le départ, comme ça on file à l’arrivée.',
      'Good evening! UK border control: yes, right here in France. We check before departure, so you can zoom off on arrival.',
    ],
    ['Passeport… photo… sourire de casino… Parfait.', 'Passport… photo… casino smile… Perfect.'],
    [
      'Tchac ! Tamponné. Bienvenue au Royaume-Uni… dans 35 minutes.',
      'Thunk! Stamped. Welcome to the United Kingdom… in 35 minutes.',
    ],
  ],
  enfant: [
    [
      'Tu sais pourquoi les poissons ne jouent jamais au casino ?',
      'Do you know why fish never play at the casino?',
    ],
    [
      'Parce qu’ils ont peur de se faire hameçonner ! Hi hi.',
      'Because they’re scared of getting hooked! Hee hee.',
    ],
    [
      'Ma valise ? Elle est pleine de jetons… en chocolat.',
      'My suitcase? It’s full of tokens… chocolate ones.',
    ],
  ],
  // Dans le wagon : l'enfant de la table de jeu, le passager du vestibule.
  'enfant-train': [
    [
      'Tu savais qu’on est SOUS la mer ? Si je colle mon oreille à la vitre, j’entends les baleines. Enfin… je crois.',
      'Did you know we’re UNDER the sea? If I put my ear on the window, I can hear whales. Well… I think.',
    ],
    [
      'Maman dit que la frontière est au milieu du tunnel. J’ai sauté au bon moment : je suis allé en Angleterre en premier !',
      'Mum says the border is in the middle of the tunnel. I jumped at the right moment: I got to England first!',
    ],
    [
      'Tu viens jouer à La Jonction avec nous ? C’est à la table, juste là. On creuse le tunnel en équipe !',
      'Want to play The Breakthrough with us? It’s at the table, right here. We dig the tunnel as a team!',
    ],
  ],
  passager: [
    [
      'Pardon, je cherche le wagon-bar… Ah non, c’est un casino ? Dans un train ? Sous la mer ? Formidable.',
      'Excuse me, I’m looking for the buffet car… Oh, it’s a casino? On a train? Under the sea? Splendid.',
    ],
    [
      'Paraît qu’on y gagne des jetons en apprenant des inventions. Moi, j’ai inventé une façon de dormir debout.',
      'Apparently you win tokens by learning about inventions. I invented a way to sleep standing up.',
    ],
    [
      'La porte dorée, là, derrière moi. Si tu vois la machine à sous qui parle, dis-lui bonjour de ma part.',
      'The golden door, right behind me. If you see the talking slot machine, say hello from me.',
    ],
  ],
}

// Plaque au-dessus de la porte du vestibule : toujours dans les deux langues.
export const PLAQUE = ['Wagon-musée →', 'Museum car →']

const fr = {
  'arrivee.titre': 'Arrivée en navette',
  'arrivee.passer': 'Passer l’arrivée',
  'arrivee.quai': 'Quai de Coquelles',
  'arrivee.quaiAide':
    'Suis la ligne dorée jusqu’à la porte ouverte du wagon. En chemin, parle aux personnages avec F.',
  'arrivee.directement': 'Monter directement à bord',
  'arrivee.touches':
    'Z Q S D ou flèches : marcher · souris ou ← → : regarder · F : parler · Échap : passer',
  'arrivee.cliquer': 'Clique sur la scène pour regarder avec la souris.',
  'arrivee.cliquerCourt': 'Clique pour regarder avec la souris',
  'arrivee.parler': ({ nom }) => `Parler : ${nom}`,
  'arrivee.monter': 'Monter à bord',
  'arrivee.suivant': 'Suite',
  'arrivee.fermer': 'Au revoir',
  'arrivee.tampon': 'CONTRÔLÉ · CHECKED',
  'arrivee.tamponAnnonce': 'Passeport tamponné par le douanier britannique.',
  'arrivee.wagon': 'À bord de la navette',
  'arrivee.wagonAide': 'Regarde par la fenêtre : souris ou flèches ← →.',
  'arrivee.annonce':
    'Mesdames et messieurs, les portes se ferment. Bienvenue à bord de la navette pour Folkestone : arrivée dans 35 minutes.',
  'arrivee.tunnel': 'Dans le tunnel sous la Manche',
  'arrivee.tunnelAide': 'La frontière approche…',
  'arrivee.allerCasino': 'Aller au casino',
  'arrivee.queFaire': 'Que faire ici ?',
  'arrivee.queFaireAide': 'Tout ce qu’on peut faire ici, sans viser ni marcher.',
  'arrivee.fermerListe': 'Fermer',
  'arrivee.aideAfficher': 'Afficher l’aide',
  'arrivee.aideReplier': 'Replier l’aide',
  'arrivee.touchesTitre': 'Les touches',
  'wagon.assisAide':
    'Te voilà à ta place, côté fenêtre. F ou Espace : te lever et explorer le wagon.',
  'wagon.deboutAide':
    'Marche dans l’allée. Au bout du wagon, la porte dorée mène au wagon-musée, puis au casino ; reviens à ta place pour te rasseoir.',
  'arrivee.musee': 'Wagon-musée',
  'musee.aide':
    'Les grandes réussites de 2006 à 2046, dans l’ordre du temps : approche-toi d’une vitrine et appuie sur F pour lire son cartel. Les souvenirs du futur se débloquent avec des jetons. Tout au bout, la porte dorée du casino.',
  'musee.retourAide':
    'De retour dans le wagon-musée. La traversée continue : la porte dorée derrière toi ramène au casino.',
  'train.musee': 'Wagon-musée',
  'train.casino': 'Casino des Inventions',
  'train.futur': 'Souvenir du futur',
  'train.reel': 'Réussite réelle',
  'cible.porte-musee': 'Ouvrir la porte du wagon-musée',
  'cible.porte-casino': 'Entrer dans le casino',
  'cible.lire': ({ nom }) => `Lire le cartel : ${nom}`,
  'cible.cartels': 'Lire les cartels du wagon-musée',
  'cible.debloquer': ({ nom, prix, jetons }) =>
    `Débloquer le souvenir du futur « ${nom} » : ${prix} jetons (tu en as ${jetons})`,
  'cible.verrouillee': ({ nom, prix, jetons }) =>
    `Souvenir du futur verrouillé « ${nom} » : ${prix} jetons, tu en as ${jetons}`,
  'musee.verrouCartel': ({ prix }) =>
    `Souvenir encore flou… ${prix} jetons pour le faire ressurgir. Les jetons se gagnent en apprenant, aux machines du casino.`,
  'musee.toutTitre': 'Vous avez tout débloqué !',
  'musee.toutTexte': ({ n }) =>
    `Les ${n} souvenirs du futur du wagon-musée sont revenus, du plus proche au plus lointain. Le musée des réussites de l’Humanité, de 2006 à 2046, est complet : à vous de construire cet avenir !`,
  'musee.toutFermer': 'Continuer la visite',
  'perso.cartel': 'Cartel',
  'wagon.tunnelAide': 'Dans le tunnel, les lumières baissent. La traversée continue.',
  'wagon.touches':
    'Z Q S D ou flèches : marcher · souris ou ← → : regarder · F : agir · Échap : que faire ici ?',
  'wagon.seLever': 'Se lever',
  'cible.siege': 'Se rasseoir',
  'cible.ecran': 'Écran d’information : tableau de bord',
  'cible.chariot': 'Chariot de friandises : une devinette',
  'cible.enfant-train': 'Parler à l’enfant',
  'cible.passager': 'Parler au passager',
  'cible.famille': 'Table familiale : pause en famille',
  'cible.agent': 'Parler à l’agent d’accueil',
  'cible.douanier': 'Parler au douanier',
  'cible.enfant': 'Parler à l’enfant',
  'cible.porte': 'Monter à bord',
  'perso.enfant-train': 'Un enfant à la table de jeu',
  'perso.passager': 'Un passager perdu',
  'ecran.arrivee': ({ min }) => `Arrivée dans ${min} min`,
  'ecran.escale': 'Escale',
  'ecran.enGare': 'En gare',
  'ecran.bienvenue': 'Bienvenue à bord !',
  'ecran.frontiere': 'FRONTIÈRE · BORDER',
  'perso.agent': 'L’agent d’accueil',
  'perso.douanier': 'Le douanier britannique',
  'perso.enfant': 'Un enfant et sa valise',
  'perso.porte': 'La porte du wagon',
  'panneau.quai': 'Coquelles → Folkestone',
  'panneau.douane': 'Contrôle UK',
  'panneau.navette': 'La Navette des Inventions',
  'affiche.entete': 'CASINO DES INVENTIONS',
  'affiche.salle': 'Ce soir au casino',
  'affiche.futur': 'Souvenir du futur',
  'tableau.titre': 'DÉPARTS · COQUELLES',
  'tableau.aLHeure': 'À L’HEURE',
  'tableau.casino': 'CASINO DES INVENTIONS',
  'tableau.voie': 'VOIE 1',
}

const en = {
  'arrivee.titre': 'Arriving by shuttle',
  'arrivee.passer': 'Skip the arrival',
  'arrivee.quai': 'Coquelles platform',
  'arrivee.quaiAide':
    'Follow the golden line to the open carriage door. On the way, talk to people with F.',
  'arrivee.directement': 'Board right away',
  'arrivee.touches': 'W A S D or arrows: walk · mouse or ← →: look · F: talk · Esc: skip',
  'arrivee.cliquer': 'Click the scene to look around with the mouse.',
  'arrivee.cliquerCourt': 'Click to look around with the mouse',
  'arrivee.parler': ({ nom }) => `Talk: ${nom}`,
  'arrivee.monter': 'Board the shuttle',
  'arrivee.suivant': 'Next',
  'arrivee.fermer': 'Goodbye',
  'arrivee.tampon': 'CHECKED · CONTRÔLÉ',
  'arrivee.tamponAnnonce': 'Passport stamped by the UK border officer.',
  'arrivee.wagon': 'On board the shuttle',
  'arrivee.wagonAide': 'Look out of the window: mouse or ← → arrows.',
  'arrivee.annonce':
    'Ladies and gentlemen, the doors are closing. Welcome aboard the shuttle to Folkestone: arriving in 35 minutes.',
  'arrivee.tunnel': 'In the Channel Tunnel',
  'arrivee.tunnelAide': 'The border is coming up…',
  'arrivee.allerCasino': 'Go to the casino',
  'arrivee.queFaire': 'What can I do here?',
  'arrivee.queFaireAide': 'Everything you can do here, without aiming or walking.',
  'arrivee.fermerListe': 'Close',
  'arrivee.aideAfficher': 'Show help',
  'arrivee.aideReplier': 'Fold help',
  'arrivee.touchesTitre': 'Keys',
  'wagon.assisAide':
    'Here’s your seat, by the window. F or Space: stand up and explore the carriage.',
  'wagon.deboutAide':
    'Walk down the aisle. At the end of the carriage, the golden door leads to the museum car, then to the casino; go back to your seat to sit down.',
  'arrivee.musee': 'Museum car',
  'musee.aide':
    'The great achievements from 2006 to 2046, in time order: walk up to a display case and press F to read its label. Memories from the future are unlocked with tokens. At the very end, the golden casino door.',
  'musee.retourAide':
    'Back in the museum car. The crossing goes on: the golden door behind you leads back to the casino.',
  'train.musee': 'Museum car',
  'train.casino': 'Casino of Inventions',
  'train.futur': 'Memory from the future',
  'train.reel': 'Real achievement',
  'cible.porte-musee': 'Open the museum car door',
  'cible.porte-casino': 'Enter the casino',
  'cible.lire': ({ nom }) => `Read the label: ${nom}`,
  'cible.cartels': 'Read the museum car labels',
  'cible.debloquer': ({ nom, prix, jetons }) =>
    `Unlock the memory from the future “${nom}”: ${prix} tokens (you have ${jetons})`,
  'cible.verrouillee': ({ nom, prix, jetons }) =>
    `Locked memory from the future “${nom}”: ${prix} tokens, you have ${jetons}`,
  'musee.verrouCartel': ({ prix }) =>
    `A memory still blurred… ${prix} tokens to bring it back. Tokens are earned by learning, at the casino machines.`,
  'musee.toutTitre': 'You have unlocked everything!',
  'musee.toutTexte': ({ n }) =>
    `All ${n} memories from the future in the museum car are back, from the nearest to the furthest. The museum of humanity’s achievements, from 2006 to 2046, is complete: now it’s your turn to build that future!`,
  'musee.toutFermer': 'Continue the visit',
  'perso.cartel': 'Label',
  'wagon.tunnelAide': 'In the tunnel, the lights dim. The crossing goes on.',
  'wagon.touches':
    'W A S D or arrows: walk · mouse or ← →: look · F: act · Esc: what can I do here?',
  'wagon.seLever': 'Stand up',
  'cible.siege': 'Sit back down',
  'cible.ecran': 'Information screen: dashboard',
  'cible.chariot': 'Snack trolley: a riddle',
  'cible.enfant-train': 'Talk to the child',
  'cible.passager': 'Talk to the passenger',
  'cible.famille': 'Family table: family break',
  'cible.agent': 'Talk to the welcome agent',
  'cible.douanier': 'Talk to the border officer',
  'cible.enfant': 'Talk to the child',
  'cible.porte': 'Board the shuttle',
  'perso.enfant-train': 'A child at the games table',
  'perso.passager': 'A lost passenger',
  'ecran.arrivee': ({ min }) => `Arriving in ${min} min`,
  'ecran.escale': 'Stopover',
  'ecran.enGare': 'In the station',
  'ecran.bienvenue': 'Welcome aboard!',
  'ecran.frontiere': 'BORDER · FRONTIÈRE',
  'perso.agent': 'The welcome agent',
  'perso.douanier': 'The UK border officer',
  'perso.enfant': 'A child with a suitcase',
  'perso.porte': 'The carriage door',
  'panneau.quai': 'Coquelles → Folkestone',
  'panneau.douane': 'UK Border',
  'panneau.navette': 'The Inventions Shuttle',
  'affiche.entete': 'CASINO OF INVENTIONS',
  'affiche.salle': 'Tonight at the casino',
  'affiche.futur': 'Memory from the future',
  'tableau.titre': 'DEPARTURES · COQUELLES',
  'tableau.aLHeure': 'ON TIME',
  'tableau.casino': 'CASINO OF INVENTIONS',
  'tableau.voie': 'PLATFORM 1',
}

export const TEXTES_ARRIVEE = { fr, en }
