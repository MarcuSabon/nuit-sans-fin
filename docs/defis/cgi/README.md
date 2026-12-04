# Défi CGI — « All in sur l'expérience utilisateur »

**Thème** : ergonomie et accessibilité. Une fonctionnalité inspirée du casino, intégrée au
projet, qui apporte une vraie valeur, avec une composante IA utile, et sans argent réel.

**Essayer** : <https://nuit-sans-fin.web.app> (version en ligne de `main`). La visite commence
sur le quai de la navette ; « Passer l'arrivée », en haut à droite, mène directement au casino.

## Notre réponse : le musée EST un casino

Le musée des réussites de l'Humanité (2006–2046) se visite à la première personne, dans un
casino en 3D : le Grand Palais. Chaque machine est une salle du musée : on joue pour faire
ressurgir des souvenirs du futur, et on gagne des jetons **en apprenant**. Aucun achat, aucun
argent réel, et chaque jeu affiche ses vraies probabilités avant de jouer.

| Machine                 | Mécanique casino détournée                                           | Ce qu'on apprend     |
| ----------------------- | -------------------------------------------------------------------- | -------------------- |
| Le Jackpot des époques  | 3 rouleaux d'inventions ; dire laquelle est la plus ancienne         | associer les faits   |
| Plus tôt ou plus tard ? | Un « blackjack chronologique » : placer chaque carte, compte affiché | la chronologie       |
| La Roulette du temps    | La bille tombe sur une invention ; on mise sur son époque            | situer dans le temps |
| La Roue de la fortune   | La roue tire un thème, puis une visite guidée de 3 souvenirs         | découvrir un thème   |

Les jetons servent aussi dans le **wagon-musée** de la navette : les 7 souvenirs du futur
(2027–2046) s'y débloquent, de plus en plus cher (2 à 8 jetons), jusqu'au message « Vous avez
tout débloqué ! ».

## La composante IA

- Elle **choisit les souvenirs** que révèlent les machines selon la progression du visiteur :
  les inventions jamais vues sortent 3 fois plus souvent, celles ratées 2 fois plus.
- La **Roue** agrandit les thèmes que le visiteur a aimés (questions réussies) ; la taille de
  chaque part est affichée en pourcentage.
- **L'interface dit ce qu'elle fait** : chaque jeu affiche une phrase d'explication de la sélection.
- Tout tourne dans le navigateur : rien n'est envoyé à un serveur d'IA. Aujourd'hui, c'est un
  repli heuristique (`src/ia/index.js`), avec une API prévue pour accueillir un vrai modèle.

## Accessibilité et ergonomie

- **Tout se joue au clavier** : ZQSD ou flèches, F ou Entrée pour jouer, Échap pour le menu des
  touches. La souris, le doigt et le clavier font la même chose.
- La 3D est doublée en HTML : la machine visée, le lieu et les résultats sont annoncés aux
  lecteurs d'écran (`aria-live`). Les jeux sont des `<dialog>` (titre, Échap, focus rendu).
- `prefers-reduced-motion` respecté : pas de rouleaux, de roues qui tournent ni de mouvement de
  caméra automatique.
- Jamais d'information portée par la couleur seule : symbole et contour en plus.
- Pas de limite de temps. Testé à 375 px de large, en français et en anglais.
- Sans WebGL, une liste des machines remplace la salle.

## Clins d'œil casino

- La page 404 « Rien ne va plus ! ».
- Une musique lofi et des bruits de salle (machines, jetons, bille), fabriqués par le navigateur,
  avec un bouton « Son » toujours visible.
- Le compteur de jetons, les croupiers, le barman et l’hôtesse dans la salle.

## Où est le code

| Partie                 | Dossier                     |
| ---------------------- | --------------------------- |
| Salle 3D, déplacements | `src/casino/`               |
| Les machines           | `src/casino/machines/<id>/` |
| L'IA                   | `src/ia/`                   |
| Le catalogue du musée  | `src/data/inventions.js`    |
| Jetons et découvertes  | `src/lib/progression.js`    |
| Ambiance sonore        | `src/lib/ambianceSonore.js` |

## En local

```bash
npm install
npm run dev     # http://localhost:5173 (ajouter ?jetons=50 pour tester avec des jetons)
npm run check   # règles, lint, format, tests, build
```
