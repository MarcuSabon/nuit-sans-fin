// Textes de l'interface de la traversée (bandeau, tableau de bord, annonces), en FR et en EN.
// Utilisation : const { t } = useTraduction(TEXTES_TRAVERSEE)

const fr = {
  'bouton.traversee': 'Traversée',
  'bouton.traverseeAide': 'Ouvrir le tableau de bord de la traversée sous la Manche',

  'gare.coquelles': 'Coquelles',
  'gare.folkestone': 'Folkestone',

  'bandeau.titre': 'Traversée sous la Manche',
  'bandeau.trajet': ({ depart, arrivee }) => `${depart} → ${arrivee}`,
  'bandeau.arrivee': ({ min }) => `Arrivée dans ~${min} min`,
  'bandeau.arrive': ({ gare }) => `Arrivé à ${gare}`,
  'bandeau.escale': ({ min }) => `Escale, départ du retour dans ~${min} min`,
  'bandeau.demo': 'démo accélérée',
  'bandeau.pause': 'en pause',
  'bandeau.famille': 'Pause en famille',
  'bandeau.tableau': 'Tableau de bord',
  'bandeau.courtArrivee': 'Arrivée dans',
  'bandeau.courtEscale': 'Départ du retour dans',
  'bandeau.details': 'Détails',
  'bandeau.replier': 'Masquer',
  'bandeau.position': ({ pourcent, lieu }) =>
    `Le train a parcouru ${pourcent} % du trajet ${lieu}.`,
  'lieu.quai': '(sur le quai)',
  'lieu.terre': '(sur terre)',
  'lieu.tunnelFr': '(dans le tunnel, côté France)',
  'lieu.tunnelUk': '(dans le tunnel, côté Royaume-Uni)',

  'reseau.en-ligne': 'En ligne',
  'reseau.faible': 'Réseau faible',
  'reseau.hors-ligne': 'Hors ligne',
  'reseau.simule': '(simulé)',
  'reseau.libelle': 'Réseau :',
  'marche.en-ligne': 'Tout fonctionne.',
  'marche.faible':
    'Le casino et les jeux marchent normalement ; les cartes postales peuvent mettre du temps à partir.',
  'marche.hors-ligne':
    'Ce qui marche encore : tout le casino, tes jetons et les jeux en famille. Les cartes postales partiront au retour du réseau.',
  'cartes.attente': ({ n }) =>
    `${n} carte${n > 1 ? 's' : ''} postale${n > 1 ? 's' : ''} en attente`,

  'regie.titre': 'Tableau de bord de la traversée',
  'regie.intro':
    'Simule une traversée Coquelles ⇄ Folkestone : le site réagit à chaque événement (tunnel, réseau coupé, remous, langue…).',
  'regie.fermer': 'Fermer',
  'regie.trajet': 'Trajet',
  'regie.aller': 'Aller : Coquelles → Folkestone',
  'regie.retour': 'Retour : Folkestone → Coquelles',
  'regie.allerRetour': 'Aller-retour',
  'regie.vitesse': 'Vitesse',
  'regie.demo': 'Démo accélérée (90 s par trajet)',
  'regie.reelle': 'Temps réel (35 min par trajet)',
  'regie.embarquer': 'Embarquer',
  'regie.enCours': ({ trajet, vitesse }) => `Traversée en cours : ${trajet}, ${vitesse}.`,
  'regie.vitesseDemo': 'démo accélérée',
  'regie.vitesseReelle': 'temps réel',
  'regie.pause': 'Pause',
  'regie.reprendre': 'Reprendre',
  'regie.suivant': 'Événement suivant',
  'regie.prochain': ({ nom }) => `Prochain : ${nom}`,
  'regie.aucunProchain': 'Plus aucun événement : la traversée est arrivée.',
  'regie.terminer': 'Terminer la traversée',
  'regie.manuels': 'Déclencher un événement',
  'regie.manuelsAide': 'Marche aussi sans traversée en cours.',
  'regie.journal': 'Journal des événements',
  'regie.journalVide': 'Aucun événement pour l’instant.',
  'regie.manuel': '(manuel)',

  'preparer.titre': 'Préparer le voyage',
  'preparer.aide':
    'Télécharge maintenant tout le casino (3D comprise) pour qu’il marche sans réseau sous la mer.',
  'preparer.bouton': 'Préparer le voyage',
  'preparer.progression': ({ fait, total }) => `${fait} sur ${total}`,
  'preparer.pret': 'Prêt pour le voyage : tout le casino est sur cet appareil.',
  'preparer.aFaire': ({ manque }) => `Il reste ${manque} à télécharger.`,
  'preparer.erreur':
    'Certains fichiers n’ont pas pu être téléchargés (réseau coupé ?). Réessaie quand le réseau revient.',
  'preparer.indisponible':
    'Mode hors connexion indisponible ici (version de développement ou navigateur trop ancien).',
  'preparer.enCours': 'Téléchargement…',
  'unite.ko': ({ n }) => `${n} ko`,
  'unite.mo': ({ n }) => `${n} Mo`,

  'annonce.region': 'Annonce de la traversée',
  'annonce.fermer': 'Fermer l’annonce',
  'annonce.jouer': 'Jouer en famille',
  'annonce.plusTard': 'Plus tard',
}

const en = {
  'bouton.traversee': 'Crossing',
  'bouton.traverseeAide': 'Open the Channel crossing dashboard',

  'gare.coquelles': 'Coquelles',
  'gare.folkestone': 'Folkestone',

  'bandeau.titre': 'Channel crossing',
  'bandeau.trajet': ({ depart, arrivee }) => `${depart} → ${arrivee}`,
  'bandeau.arrivee': ({ min }) => `Arriving in ~${min} min`,
  'bandeau.arrive': ({ gare }) => `Arrived in ${gare}`,
  'bandeau.escale': ({ min }) => `Stopover, return trip leaves in ~${min} min`,
  'bandeau.demo': 'fast demo',
  'bandeau.pause': 'paused',
  'bandeau.famille': 'Family break',
  'bandeau.tableau': 'Dashboard',
  'bandeau.courtArrivee': 'Arriving in',
  'bandeau.courtEscale': 'Return trip leaves in',
  'bandeau.details': 'Details',
  'bandeau.replier': 'Hide',
  'bandeau.position': ({ pourcent, lieu }) =>
    `The train has covered ${pourcent}% of the trip ${lieu}.`,
  'lieu.quai': '(on the platform)',
  'lieu.terre': '(on land)',
  'lieu.tunnelFr': '(in the tunnel, French side)',
  'lieu.tunnelUk': '(in the tunnel, UK side)',

  'reseau.en-ligne': 'Online',
  'reseau.faible': 'Weak network',
  'reseau.hors-ligne': 'Offline',
  'reseau.simule': '(simulated)',
  'reseau.libelle': 'Network:',
  'marche.en-ligne': 'Everything works.',
  'marche.faible': 'The casino and games work as usual; postcards may take a while to send.',
  'marche.hors-ligne':
    'Still working: the whole casino, your tokens and the family games. Postcards will be sent when the network is back.',
  'cartes.attente': ({ n }) => `${n} postcard${n === 1 ? '' : 's'} waiting`,

  'regie.titre': 'Crossing dashboard',
  'regie.intro':
    'Simulate a Coquelles ⇄ Folkestone crossing: the site reacts to each event (tunnel, network cut, bumps, language…).',
  'regie.fermer': 'Close',
  'regie.trajet': 'Trip',
  'regie.aller': 'Outward: Coquelles → Folkestone',
  'regie.retour': 'Return: Folkestone → Coquelles',
  'regie.allerRetour': 'Round trip',
  'regie.vitesse': 'Speed',
  'regie.demo': 'Fast demo (90 s per trip)',
  'regie.reelle': 'Real time (35 min per trip)',
  'regie.embarquer': 'Board the shuttle',
  'regie.enCours': ({ trajet, vitesse }) => `Crossing in progress: ${trajet}, ${vitesse}.`,
  'regie.vitesseDemo': 'fast demo',
  'regie.vitesseReelle': 'real time',
  'regie.pause': 'Pause',
  'regie.reprendre': 'Resume',
  'regie.suivant': 'Next event',
  'regie.prochain': ({ nom }) => `Next: ${nom}`,
  'regie.aucunProchain': 'No more events: the crossing has arrived.',
  'regie.terminer': 'End the crossing',
  'regie.manuels': 'Trigger an event',
  'regie.manuelsAide': 'Also works without a crossing in progress.',
  'regie.journal': 'Event log',
  'regie.journalVide': 'No events yet.',
  'regie.manuel': '(manual)',

  'preparer.titre': 'Prepare the trip',
  'preparer.aide':
    'Download the whole casino now (3D included) so it works without a network under the sea.',
  'preparer.bouton': 'Prepare the trip',
  'preparer.progression': ({ fait, total }) => `${fait} of ${total}`,
  'preparer.pret': 'Ready for the trip: the whole casino is on this device.',
  'preparer.aFaire': ({ manque }) => `${manque} left to download.`,
  'preparer.erreur':
    'Some files could not be downloaded (network cut?). Try again when the network is back.',
  'preparer.indisponible':
    'Offline mode is not available here (development build or browser too old).',
  'preparer.enCours': 'Downloading…',
  'unite.ko': ({ n }) => `${n} kB`,
  'unite.mo': ({ n }) => `${n} MB`,

  'annonce.region': 'Crossing announcement',
  'annonce.fermer': 'Close the announcement',
  'annonce.jouer': 'Play as a family',
  'annonce.plusTard': 'Later',
}

export const TEXTES_TRAVERSEE = { fr, en }
