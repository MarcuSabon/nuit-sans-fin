// Textes de l'interface de la traversée (indicateur de réseau, mini-navette, tableau de bord,
// annonces), en FR et en EN.
// Utilisation : const { t } = useTraduction(TEXTES_TRAVERSEE)

const fr = {
  'gare.coquelles': 'Coquelles',
  'gare.folkestone': 'Folkestone',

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

  'indicateur.nom': ({ etat, simule, marche }) => `Réseau : ${etat}${simule}. ${marche}`,
  'indicateur.etat.en-ligne': 'en ligne',
  'indicateur.etat.faible': 'faible',
  'indicateur.etat.hors-ligne': 'hors ligne',
  'indicateur.marche.en-ligne': 'Tout fonctionne.',
  'indicateur.marche.faible': 'Tout le casino marche sur cet appareil.',
  'indicateur.marche.hors-ligne': 'Tout le casino marche sur cet appareil.',
  'fenetre.titre': ({ etat }) => `Réseau : ${etat}`,
  'fenetre.phrase.en-ligne': 'Internet marche normalement.',
  'fenetre.phrase.faible': 'Internet est très lent en ce moment, comme dans un tunnel.',
  'fenetre.phrase.hors-ligne': 'Plus d’internet pour l’instant, comme sous la mer.',
  'fenetre.enTraversee':
    'Une traversée de la Manche est en cours : le réseau change avec le trajet.',
  'fenetre.tableau': 'Tableau de bord de la traversée',
  'cartes.aucune': 'Aucune carte postale en attente.',

  'navette.depart': ({ depart, arrivee, min }) =>
    `Navette au départ de ${depart}, arrivée à ${arrivee} dans environ ${min} minutes.`,
  'navette.debut': ({ arrivee, min }) =>
    `Navette sous la mer, côté départ. Arrivée à ${arrivee} dans environ ${min} minutes.`,
  'navette.milieu': ({ arrivee, min }) =>
    `Navette à mi-chemin, arrivée à ${arrivee} dans environ ${min} minutes.`,
  'navette.fin': ({ arrivee, min }) =>
    `Navette sous la mer, côté arrivée. Arrivée à ${arrivee} dans environ ${min} minutes.`,
  'navette.arrivee': ({ gare }) => `Navette arrivée à ${gare}.`,
  'navette.escale': ({ gare, min }) =>
    `Navette en escale à ${gare}, départ du retour dans environ ${min} minutes.`,

  'devinette.bravo': 'Bravo, +1 jeton !',
  'devinette.rate': 'Raté !',
  'regie.surprise': 'Surprise au hasard',
  'palettes.son': 'Son des palettes',
  'palettes.passer': 'Passer',

  'palettes.annonce.fr.en':
    'Frontière franchie : l’interface passe en anglais. Le bouton « Français », en haut, la remet en français.',
  'palettes.annonce.en.en': 'Border crossed: the interface is now in English.',
  'palettes.annonce.fr.fr': 'Frontière franchie : l’interface repasse en français.',
  'palettes.annonce.en.fr': 'Border crossed: the interface is back in French.',
}

const en = {
  'gare.coquelles': 'Coquelles',
  'gare.folkestone': 'Folkestone',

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

  'indicateur.nom': ({ etat, simule, marche }) => `Network: ${etat}${simule}. ${marche}`,
  'indicateur.etat.en-ligne': 'online',
  'indicateur.etat.faible': 'weak',
  'indicateur.etat.hors-ligne': 'offline',
  'indicateur.marche.en-ligne': 'Everything works.',
  'indicateur.marche.faible': 'The whole casino works on this device.',
  'indicateur.marche.hors-ligne': 'The whole casino works on this device.',
  'fenetre.titre': ({ etat }) => `Network: ${etat}`,
  'fenetre.phrase.en-ligne': 'The internet is working normally.',
  'fenetre.phrase.faible': 'The internet is very slow right now, like in a tunnel.',
  'fenetre.phrase.hors-ligne': 'No internet for now, like under the sea.',
  'fenetre.enTraversee': 'A Channel crossing is in progress: the network changes along the way.',
  'fenetre.tableau': 'Crossing dashboard',
  'cartes.aucune': 'No postcards waiting.',

  'navette.depart': ({ depart, arrivee, min }) =>
    `Shuttle leaving ${depart}, arriving in ${arrivee} in about ${min} minutes.`,
  'navette.debut': ({ arrivee, min }) =>
    `Shuttle under the sea, near the start. Arriving in ${arrivee} in about ${min} minutes.`,
  'navette.milieu': ({ arrivee, min }) =>
    `Shuttle halfway there, arriving in ${arrivee} in about ${min} minutes.`,
  'navette.fin': ({ arrivee, min }) =>
    `Shuttle under the sea, nearly there. Arriving in ${arrivee} in about ${min} minutes.`,
  'navette.arrivee': ({ gare }) => `Shuttle arrived in ${gare}.`,
  'navette.escale': ({ gare, min }) =>
    `Shuttle stopping in ${gare}, return trip leaves in about ${min} minutes.`,

  'devinette.bravo': 'Well done, +1 token!',
  'devinette.rate': 'Not quite!',
  'regie.surprise': 'Random surprise',
  'palettes.son': 'Flap sound',
  'palettes.passer': 'Skip',

  'palettes.annonce.fr.en':
    'Frontière franchie : l’interface passe en anglais. Le bouton « Français », en haut, la remet en français.',
  'palettes.annonce.en.en': 'Border crossed: the interface is now in English.',
  'palettes.annonce.fr.fr': 'Frontière franchie : l’interface repasse en français.',
  'palettes.annonce.en.fr': 'Border crossed: the interface is back in French.',
}

export const TEXTES_TRAVERSEE = { fr, en }
