# Défi Getlink – Eurotunnel : la traversée sous la Manche

**Essayer** : <https://nuit-sans-fin.web.app>. Toute visite commence sur le quai de Coquelles.

## Notre réponse

Avant d'entrer dans le casino, le visiteur prend la navette sous la Manche. La traversée
continue ensuite pendant qu'il joue : tunnel, réseau qui faiblit, passage de la frontière,
petites surprises de bord. Le site doit rester agréable et utilisable quand le réseau disparaît.

## Les événements demandés par la consigne

| Événement de la consigne  | Ce qui se passe dans le Casino des Inventions                                           |
| ------------------------- | --------------------------------------------------------------------------------------- |
| 🌊 Remous sous la Manche  | L'écran (et la caméra dans le wagon) tremble légèrement ; rien en mouvement réduit      |
| 🌑 Passage dans le tunnel | Mode sombre de toute l'interface, lumières tamisées dans le wagon, réseau simulé faible |
| 🇬🇧 Contrôle britannique   | L'écran du wagon bascule ses palettes FR → EN et l'interface passe en anglais           |
| 🇫🇷 Retour côté français   | Retour automatique au français                                                          |
| 🎲 Pause en famille       | « La Jonction », jeu bilingue à deux équipes qui marche sans réseau (table du wagon)    |

Hors connexion : le casino et ses jeux restent utilisables réseau coupé (service worker,
« Préparer le voyage »), et chaque changement d'état est annoncé par une carte claire, lue par
les lecteurs d'écran.

## Démo en deux minutes

1. **Quai de Coquelles** : marcher (ZQSD), parler à l'agent, au douanier (tampon 🛂) et à
   l'enfant avec F, puis suivre la ligne dorée jusqu'à la porte, ou « Monter directement à bord ».
2. **Dans le wagon** : assis côté fenêtre, la porte se ferme, le conducteur annonce le départ, le
   train démarre et le paysage défile. F ou Espace pour se lever.
3. **Le wagon des voyageurs** : l'écran d'information (carte du trajet, tableau de bord), le
   chariot de friandises (une devinette), la table familiale (« La Jonction », jeu bilingue à
   deux équipes, qui marche sans réseau).
4. **Le tunnel** : lumières tamisées, l'interface passe en mode sombre, le réseau simulé faiblit.
5. **La frontière** : l'écran du wagon bascule ses palettes FR → EN, l'interface passe en anglais,
   et une annonce bilingue est lue.
6. Au bout du wagon, le **wagon-musée** (les grandes réussites 2006–2046), puis la porte dorée
   du casino. Dans le casino, une porte dorée ramène au wagon-musée.

Le **tableau de bord de la traversée** (icône réseau, en haut) permet de déclencher chaque
événement à la main pour la démo : « Événement suivant », « Surprise au hasard ».

## Ce que ça apporte

- **Bilinguisme français-anglais** de toute l'interface : bouton de langue dans l'en-tête, et
  bascule automatique à la frontière et au retour côté français.
- **Hors connexion** : un service worker et « Préparer le voyage » gardent tout le site sur
  l'appareil, 3D comprise, pour que le casino s'ouvre même sous la mer.
- **Moteur de traversée** : aller-retour Coquelles ⇄ Folkestone (démo accélérée), annonces de
  bord accessibles (lues par les lecteurs d'écran), mini-navette et indicateur de réseau.
- **Accessibilité** : tout se fait au clavier ; « Que faire ici ? » liste chaque action en boutons,
  sans viser ni marcher ; la 3D est doublée en HTML ; pas de secousse en mouvement réduit.

## Où est le code

| Partie                                     | Dossier                  |
| ------------------------------------------ | ------------------------ |
| Moteur, scénario, annonces, hors connexion | `src/traversee/`         |
| Quai, wagon, wagon-musée (3D)              | `src/traversee/arrivee/` |
| La Jonction (pause en famille)             | `src/traversee/famille/` |
