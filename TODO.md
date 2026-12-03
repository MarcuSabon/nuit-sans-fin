# Défi Othila Academy « curl-moi ça »

Le terminal est l'entrée texte du **Casino des Inventions**. En 2026, le croupier accueille un
visiteur revenu de 2046 qui cherche à retrouver ses souvenirs. Le jury pourra parcourir les mêmes
inventions que les joueurs du navigateur et épingler un souvenir sur un mur visible des deux côtés.

## Organisation à deux

- `dev-othila` est la branche commune du défi. Ce fichier y sert de tableau de suivi.
- `dev-othila-yahya` est la branche de travail de Yahya. Le binôme crée sa branche depuis
  `dev-othila` après l'intégration du casino.
- Indiquer qui prend chaque tâche dans ce fichier et la cocher après vérification. Fusionner chaque
  étape vérifiée par PR vers `dev-othila`. Le travail HTTP et le contenu peuvent avancer en parallèle.

## Tickets

- [x] **1 · Yahya · Intégrer le casino de `dev`.** Fusionner `origin/dev` dans
      `dev-othila-yahya`, lancer `npm ci` et `npm run check`, puis ouvrir une PR vers
      `dev-othila`. Vérifier dans le navigateur que `/` ouvre le casino et que le Jackpot se lance.
      Le catalogue est dans `src/data/inventions.js` et la progression actuelle est dans
      `src/lib/progression.js`.
- [ ] **2 · Yahya · Valider l'accueil éliminatoire sur une URL publique.** Comparer le
      déploiement d'une fonction HTTP derrière Firebase Hosting et celui d'un service Node qui sert
      aussi le build Vite. Privilégier Firebase si le projet permet le déploiement de la fonction
      et si la racine atteint bien celle-ci. Firebase donne la priorité aux fichiers statiques sur
      les réécritures. Tester `/` avec le vrai `curl` et dans le navigateur dès ce ticket.
  - [x] Accueil disponible en local avec `npm run dev` et `npm run preview`.
  - [ ] Publier et vérifier les deux réponses sur la même URL publique.
- [x] **3 · Binôme · Préparer le contenu et le parcours.** Enrichir le catalogue commun avec
      des réussites sourcées à partir de 2006 et distinguer les souvenirs fictifs jusqu'en 2046.
      Le catalogue commun inclut LIGO, James Webb et un souvenir fictif de 2046. Les trois écrans
      sont `/inventions`, `/inventions/<id>` et `/souvenirs`.
- [ ] **4 · Yahya et binôme · Relier une action aux deux interfaces.** Yahya branche une action
      `POST /souvenirs` qui valide l'ID d'une invention et l'épingle une seule fois dans un mur
      commun stocké dans Firestore. Le binôme affiche ce même mur dans le casino. Vérifier qu'un
      nouvel épinglage via `curl -d "id=<id>" https://HOST/souvenirs` apparaît dans le terminal
      et dans le navigateur sans connexion. La progression du Jackpot est actuellement stockée
      dans le navigateur. Le mur commun donne une action vérifiable depuis les deux clients.
  - [x] Épinglage par `curl` ou par le menu clavier, affiché automatiquement dans le mur web.
  - [ ] Brancher la persistance Firestore pour le déploiement public.
- [x] **5 · Binôme · Soigner l'écran fixe.** L'accueil représente le Grand Palais et son tapis
      rouge en ASCII à partir du plan de la 3D. Les cinq zones ont des enseignes et leurs propres
      illustrations. `npm run terminal` les rend accessibles au clavier, et les chemins `curl`
      restent disponibles. Les tests mesurent la largeur après retrait des séquences ANSI.
- [x] **Machines terminal.** `/jeux` propose le Jackpot, les Cartes, la Roulette, la Roue et
      la Jonction de la Navette. Les deux modes utilisent les mêmes manches locales. Une bonne
      réponse peut épingler une invention dans le mur visible côté web.
- [ ] **6 · Ensemble · Valider le rendu.** Rejouer l'accueil, les trois écrans et l'épinglage
      depuis un autre réseau, puis vérifier le navigateur sur la même URL. Conserver l'URL et les
      commandes de démonstration et garder le site en ligne jusqu'au vendredi 11 décembre 2026.

## Contrat de l'accueil

```bash
curl -sL --max-time 10 https://HOST
```

- La commande renvoie un statut `200` et `Content-Type: text/plain; charset=utf-8`, avec le nom
  du casino, son propos en trois lignes et les commandes disponibles. Le corps est sans HTML.
- La même URL ouvre le casino dans un navigateur. La réponse tient compte de `User-Agent` et
  `Accept`. Vérifier dans les deux sens que le cache ne mélange pas HTML et texte.
- Chaque commande de démonstration répond en moins de 10 secondes, tient sur 80 colonnes visibles
  et fonctionne sans authentification.

[Documentation Firebase Hosting et Cloud Functions](https://firebase.google.com/docs/hosting/functions)
· [Priorité des réponses Firebase Hosting](https://firebase.google.com/docs/hosting/full-config#hosting_priority_order)
