// Textes de l'arrivée en navette (interface, personnages, annonces), en FR et en EN.
// Utilisation : const { t } = useTraduction(TEXTES_ARRIVEE)

// Répliques des personnages du quai : [fr, en]. La dernière réplique du douanier tamponne.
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
}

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
