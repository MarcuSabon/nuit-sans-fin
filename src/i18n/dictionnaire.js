// Textes de l'interface en français et en anglais. Une valeur peut être une chaîne avec des
// {variables} ou une fonction (pluriels…). Les textes de la traversée sont dans
// src/traversee/evenements.js ; ceux d'une machine peuvent rester dans son dossier.

const fr = {
  // Mise en page
  'layout.allerContenu': 'Aller au contenu',
  'layout.marque': 'Casino des Inventions',
  'layout.navigation': 'Navigation principale',
  'layout.lienCasino': 'Le casino',
  'layout.lienCatalogue': 'Le catalogue',
  'layout.lienSouvenirs': 'Le mur des souvenirs',
  'layout.langue': 'English',
  'layout.langueAide': 'Switch to English',
  'layout.outils': 'Réseau, langue et son',
  'son.coupe': 'Son coupé',
  'son.actif': 'Son activé',
  'son.activer': 'Activer la musique et les bruits du casino',
  'son.couper': 'Couper la musique et les bruits du casino',
  'erreur.page':
    "Cette page n'a pas pu s'afficher. Le reste du site reste disponible : essaie de recharger la page.",
  'erreur.recharger': 'Recharger la page',
  chargement: 'Chargement…',

  // Casino : titre de la page (lecteurs d'écran) et compteur de jetons
  'barre.titre': 'Le Casino des Inventions',
  'barre.motJetons': ({ n }) => `jeton${n > 1 ? 's' : ''}`,

  // Casino
  'casino.ouverture': 'Ouverture du casino…',
  'casino.sansWebgl':
    "La salle 3D n'est pas disponible sur cet appareil : choisis une machine ci-dessous.",
  'casino.echec3D':
    "La salle 3D n'a pas pu se charger (connexion coupée ?) : choisis une machine ci-dessous.",
  'casino.reessayer3D': 'Réessayer la 3D',
  'casino.jouer': 'Jouer',
  'casino.parler': 'Parler',
  'casino.versMusee': 'Retourner au wagon-musée',
  'casino.toucheClic': 'clic',
  'casino.menuTouches': 'menu et touches',

  // Menu de pause (touches de la visite)
  'menu.bienvenue': 'Bienvenue au Casino des Inventions',
  'menu.pause': 'Pause',
  'menu.entrer': 'Entrer dans le casino',
  'menu.reprendre': 'Reprendre la visite',
  'menu.quai': 'Commencer sur le quai',
  'menu.quaiAide':
    "Ton appareil demande de réduire les animations : l'arrivée en navette (quai de Coquelles, puis wagon) a été sautée. Tu peux la faire quand même ; le paysage défile derrière les fenêtres du wagon.",
  'menu.touches': 'Les touches',
  'menu.deplacer': 'Se déplacer (ou flèches ↑ ↓)',
  'menu.regarder': 'Regarder autour de soi (ou flèches ← →)',
  'menu.courir': 'Courir',
  'menu.sauter': 'Sauter',
  'menu.accroupir': "S'accroupir (maintenir)",
  'menu.jouer': 'Jouer à la machine visée, discuter avec Mémo ou un personnage',
  'menu.fee': 'Appeler Mémo (fée guide) devant soi / discuter',
  'fee.nom': 'Mémo (fée guide)',
  'fee.discuter': 'Discuter',
  'fee.appelerCourt': 'appeler Mémo',
  'fee.appel': 'Hé, écoute ! Mémo flotte devant toi. Appuie sur F, Clic ou M pour discuter.',
  'guide.depart': ({ nom }) => `Claire t'emmène : ${nom}. Suis-la, ou suis la ligne dorée au sol.`,
  'guide.arrivee': ({ nom }) => `Te voici devant ${nom}. Clic ou F pour jouer.`,
  'menu.ouvrir': 'Ouvrir ce menu',

  // Liste des machines (écran de secours si la 3D est en panne)
  'liste.titre': 'Machines du musée',
  'liste.dejaJouee': 'Déjà jouée',
  'touche.souris': 'Souris',
  'touche.maj': 'Maj',
  'touche.espace': 'Espace',
  'touche.clic': 'Clic',
  'touche.echap': 'Échap',

  // Panneau de jeu
  'panneau.retour': 'Retour dans la salle',
  'panneau.probabilites': 'Probabilités :',
  'panneau.chargement': 'Chargement du jeu…',
  'panneau.erreur': "Ce jeu n'a pas pu se charger, les autres machines restent disponibles.",
  'panneau.erreurAide':
    'Sans réseau, un jeu jamais ouvert peut manquer : « Préparer le voyage » les garde tous sur cet appareil.',

  'construction.titre': 'Machine en construction.',
  'construction.aide': 'Pour la construire : recette « Ajouter une machine » dans AGENTS.md.',

  // 404
  'notfound.titre': 'Rien ne va plus !',
  'notfound.texte':
    "La bille est tombée sur une case qui n'existe pas : cette page est introuvable.",
  'notfound.retour': 'Retourner au casino',

  // Jackpot
  'jackpot.rouleaux': 'Rouleaux de la machine',
  'jackpot.brelan': ({ categorie, gain }) =>
    `JACKPOT ! Trois inventions « ${categorie} » : +${gain} jetons.`,
  'jackpot.paire': ({ gain }) =>
    `Paire de catégories : +${gain} jeton. À toi : laquelle est la plus ancienne ?`,
  'jackpot.arret': 'Les rouleaux sont arrêtés. Laquelle de ces inventions est la plus ancienne ?',
  'jackpot.bravo': ({ nom, gain }) => `Bravo ! ${nom} est la plus ancienne. +${gain} jetons.`,
  'jackpot.rate': ({ nom, annee }) => `Raté : la plus ancienne était ${nom} (${annee}).`,
  'jackpot.question': ({ gain }) => `Laquelle est la plus ancienne ? (+${gain} jetons si juste)`,
  'jackpot.enSavoirPlus': 'En savoir plus',
  'jackpot.enSavoirPlusSur': ({ nom }) => ` sur ${nom} (nouvel onglet)`,
  'jackpot.levier': ({ mise }) => `Tirer le levier (${mise} jeton)`,
  'jackpot.secours': ({ n }) => `Recevoir ${n} jetons gratuits`,
  'jackpot.secoursMessage': ({ n }) => `La maison t'offre ${n} jetons pour continuer à apprendre.`,
  'jackpot.chances': ({ paire, brelan }) =>
    `Chances au prochain tirage : paire ${paire}, jackpot ${brelan}.`,
}

const en = {
  'layout.allerContenu': 'Skip to content',
  'layout.marque': 'Casino of Inventions',
  'layout.navigation': 'Main navigation',
  'layout.lienCasino': 'The casino',
  'layout.lienCatalogue': 'The catalogue',
  'layout.lienSouvenirs': 'The memory wall',
  'layout.langue': 'Français',
  'layout.langueAide': 'Passer en français',
  'layout.outils': 'Network, language and sound',
  'son.coupe': 'Sound off',
  'son.actif': 'Sound on',
  'son.activer': 'Turn on the music and casino sounds',
  'son.couper': 'Turn off the music and casino sounds',
  'erreur.page':
    'This page could not be displayed. The rest of the site is still available: try reloading the page.',
  'erreur.recharger': 'Reload the page',
  chargement: 'Loading…',

  'barre.titre': 'The Casino of Inventions',
  'barre.motJetons': ({ n }) => `token${n === 1 ? '' : 's'}`,

  'casino.ouverture': 'Opening the casino…',
  'casino.sansWebgl': 'The 3D room is not available on this device: choose a machine below.',
  'casino.echec3D': 'The 3D room could not load (connection lost?): choose a machine below.',
  'casino.reessayer3D': 'Retry 3D',
  'casino.jouer': 'Play',
  'casino.parler': 'Talk',
  'casino.versMusee': 'Back to the museum car',
  'casino.toucheClic': 'click',
  'casino.menuTouches': 'menu and keys',

  'menu.bienvenue': 'Welcome to the Casino of Inventions',
  'menu.pause': 'Paused',
  'menu.entrer': 'Enter the casino',
  'menu.reprendre': 'Resume the visit',
  'menu.quai': 'Start on the platform',
  'menu.quaiAide':
    'Your device asks for reduced motion, so the shuttle arrival (Coquelles platform, then the carriage) was skipped. You can still play it; the landscape scrolls past the carriage windows.',
  'menu.touches': 'Keys',
  'menu.deplacer': 'Move (or arrows ↑ ↓)',
  'menu.regarder': 'Look around (or arrows ← →)',
  'menu.courir': 'Run',
  'menu.sauter': 'Jump',
  'menu.accroupir': 'Crouch (hold)',
  'menu.jouer': 'Play the machine you are facing, talk to Mémo or a character',
  'menu.fee': 'Call Mémo (fairy guide) in front of you / talk',
  'fee.nom': 'Mémo (fairy guide)',
  'fee.discuter': 'Talk',
  'fee.appelerCourt': 'call Mémo',
  'fee.appel': 'Hey, listen! Mémo is hovering right in front of you. Press F, Click or M to talk.',
  'guide.depart': ({ nom }) =>
    `Claire is taking you to: ${nom}. Follow her, or follow the golden line on the floor.`,
  'guide.arrivee': ({ nom }) => `Here you are at ${nom}. Click or press F to play.`,
  'menu.ouvrir': 'Open this menu',

  'liste.titre': 'Museum machines',
  'liste.dejaJouee': 'Already played',
  'touche.souris': 'Mouse',
  'touche.maj': 'Shift',
  'touche.espace': 'Space',
  'touche.clic': 'Click',
  'touche.echap': 'Esc',

  'panneau.retour': 'Back to the room',
  'panneau.probabilites': 'Odds:',
  'panneau.chargement': 'Loading the game…',
  'panneau.erreur': 'This game could not load, the other machines are still available.',
  'panneau.erreurAide':
    'Without a network, a game never opened before may be missing: “Prepare the trip” keeps them all on this device.',

  'construction.titre': 'Machine under construction.',
  'construction.aide': 'To build it: “Add a machine” recipe in AGENTS.md.',

  'notfound.titre': 'Rien ne va plus! (No more bets!)',
  'notfound.texte': 'The ball landed on a pocket that does not exist: this page cannot be found.',
  'notfound.retour': 'Back to the casino',

  'jackpot.rouleaux': 'Machine reels',
  'jackpot.brelan': ({ categorie, gain }) =>
    `JACKPOT! Three “${categorie}” inventions: +${gain} tokens.`,
  'jackpot.paire': ({ gain }) =>
    `Matching pair of categories: +${gain} token. Your turn: which one is the oldest?`,
  'jackpot.arret': 'The reels have stopped. Which of these inventions is the oldest?',
  'jackpot.bravo': ({ nom, gain }) => `Well done! ${nom} is the oldest. +${gain} tokens.`,
  'jackpot.rate': ({ nom, annee }) => `Not quite: the oldest was ${nom} (${annee}).`,
  'jackpot.question': ({ gain }) => `Which one is the oldest? (+${gain} tokens if right)`,
  'jackpot.enSavoirPlus': 'Learn more',
  'jackpot.enSavoirPlusSur': ({ nom }) => ` about ${nom} (new tab, in French)`,
  'jackpot.levier': ({ mise }) => `Pull the lever (${mise} token)`,
  'jackpot.secours': ({ n }) => `Get ${n} free tokens`,
  'jackpot.secoursMessage': ({ n }) => `The house gives you ${n} tokens to keep learning.`,
  'jackpot.chances': ({ paire, brelan }) =>
    `Odds on the next spin: pair ${paire}, jackpot ${brelan}.`,
}

export const DICTIONNAIRE = { fr, en }
