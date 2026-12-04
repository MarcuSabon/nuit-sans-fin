# 🎰 Le Casino des Inventions

Projet de la **Nuit de l'Info 2026** (rendu le vendredi 4 décembre à 8 h 01).
Sujet : le musée des réussites de l'Humanité entre 2006 et 2046 (souvenirs d'un voyage en 2046).
Défi visé : **CGI — « All in sur l'expérience utilisateur »** (ergonomie et accessibilité).

Le musée est un casino en 3D dans le navigateur : chaque machine est une salle du musée.
On joue pour découvrir des inventions, on apprend pour gagner des jetons. Aucun argent réel.

**Le site : <https://nuit-sans-fin.web.app>**

La visite commence normalement sur le quai de Coquelles, avant de monter dans la navette. Si
ton appareil demande de réduire les animations, le site ouvre directement le hall et propose
**« Commencer sur le quai »** : choisis ce bouton de préférence, pour vivre l'arrivée en
entier (quai, wagon, puis casino).

- **Règles pour toute l'équipe et toutes les IA** : [AGENTS.md](AGENTS.md) — à lire en premier
- **Un README par défi** (CGI, Eurotunnel, Othila, mascotte, Casse-site) : [docs/defis](docs/defis/README.md)
- **Défi mascotte CESI Arras** : [cahier des charges et plan incrémental](docs/mascotte/README.md)
  pour « Faire revenir une mascotte d'antan » (distinct du défi CGI décrit ci-dessus).
- **Travail à réaliser pour la mascotte** : [TODO détaillé](TODO.md), avec dépendances,
  responsabilités et critères de validation.
- **Mémo est intégré** : [recette, vérifications et livraison](docs/mascotte/recette.md).

## Les branches

| Branche | Contenu                                    | En ligne                                          |
| ------- | ------------------------------------------ | ------------------------------------------------- |
| `main`  | Règles communes + version stable           | <https://nuit-sans-fin.web.app>                   |
| `dev`   | **Le jeu en cours** : c'est ici qu'on code | canal d'aperçu `dev` (lien dans Actions → Deploy) |

Chaque défi possède sa branche de travail (notamment `dev-mascotte`). Les tâches partent
de la branche du défi et y reviennent par pull request, puis le défi rejoint `dev`.
**Vers 7 h 30 au plus tard** :
pull request de `dev` vers `main` pour mettre le jeu en ligne avant le rendu de 8 h 01.

## Démarrer

```bash
git clone git@github.com:MarcuSabon/nuit-sans-fin.git && cd nuit-sans-fin
git switch dev               # le jeu est sur dev
npm install
cp .env.example .env.local   # config Firebase : demander à l'équipe (jamais sur Git)
npm run dev                  # http://localhost:5173
```

La page Démo (`/demo`) a besoin de `.env.local` ; le casino (sur `dev`) fonctionne sans.

### Défi Othila en local

Sur `dev-othila`, lancez `npm run dev`, puis ouvrez `http://localhost:5173` dans un navigateur
pour jouer. Sur la même adresse, la commande suivante affiche l'accueil terminal.

```bash
curl -sL --max-time 10 http://localhost:5173
```

Le catalogue, les fiches et le mur fonctionnent dans le navigateur et dans `curl`. Le mur local
est partagé entre les deux vues, s'actualise automatiquement côté web et se vide au redémarrage.

Lancez `npm run terminal` dans un deuxième terminal pour visiter avec les flèches et Entrée.
Dans une fiche, choisissez « Épingler ce souvenir ». PgUp et PgDn font défiler l'écran, et Q quitte.
Un autre serveur compatible se sélectionne avec `npm run terminal -- http://localhost:4173`.

Dans la visite, choisissez « Machines jouables » ou la machine d'une salle. Les chemins `/jeux`
et `/jeux/<id>` servent aussi à jouer avec `curl`. Recopiez les commandes de démarrage et de
réponse affichées par la machine, avec le numéro de manche donné par le serveur.

```bash
URL=http://localhost:5173
curl -sL --max-time 10 "$URL/palais"
curl -sL --max-time 10 "$URL/palais/vip"
curl -sL --max-time 10 "$URL/inventions"
curl -sL --max-time 10 "$URL/inventions/images-webb"
curl -sL --max-time 10 -d 'id=images-webb' "$URL/souvenirs"
curl -sL --max-time 10 "$URL/souvenirs"
```

`npm run build && npm run preview` permet de vérifier le même comportement avec le build local
sur `http://localhost:4173`. Le déploiement Firebase Hosting actuel sert le site web statique.

## Se répartir le travail

Chaque personne prend **une zone** (détail : AGENTS.md §4) et travaille sur sa branche :

| Qui ?      | Quoi                                                                |
| ---------- | ------------------------------------------------------------------- |
| 1 par jeu  | Une machine : `src/casino/machines/<id>/` (roulette, cartes, roue…) |
| 1 personne | La composante IA : `src/ia/` (le cœur de la note du défi)           |
| 1 personne | La salle 3D et les modèles : `src/casino/`, `public/modeles/`       |
| 1 personne | Contenu du musée : `src/data/inventions.js` (sources obligatoires)  |
| 1 personne | Charte, accessibilité, relecture : `src/styles/`, tests clavier     |

```bash
git switch dev && git pull                # toujours partir de dev à jour
git switch -c feat/ma-tache               # une branche par tâche
npm run check                             # avant chaque commit
git push -u origin feat/ma-tache          # puis PR vers dev : un lien d'aperçu est posté dedans
```

## Utiliser les agents IA

Tous les outils lisent les mêmes règles, générées depuis `AGENTS.md` :

| Outil                   | Fichier lu                                          |
| ----------------------- | --------------------------------------------------- |
| Claude Code             | `CLAUDE.md` (importe AGENTS.md) + `.claude/agents/` |
| Antigravity / Gemini    | `.agent/rules/regles-projet.md`, `GEMINI.md`        |
| Cursor, Windsurf, Codex | `AGENTS.md`                                         |
| GitHub Copilot          | `.github/copilot-instructions.md`                   |

Pour changer une règle : modifier **AGENTS.md** puis `npm run agents:sync`
(la CI refuse les copies pas à jour).

Commence tes demandes par le rôle : « Rôle : machine — crée la Roulette du temps… ».
Dans Claude Code : « Utilise l'agent machine pour… ». Rôles : `machine`, `scene3d`, `ia`,
`contenu`, `data`, `designer`, `frontend`, `reviewer`.

## Commandes

| Commande               | Effet                                                 |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Serveur de développement                              |
| `npm run check`        | Règles des agents + lint + format + tests + build     |
| `npm run format`       | Formate tout le code                                  |
| `npm run agents:sync`  | Régénère les règles de chaque outil IA                |
| `npm run deploy`       | Déploiement manuel (secours, normalement automatique) |
| `npm run deploy:rules` | Publie les règles de sécurité Firestore               |

## Infrastructure (déjà en place)

- Hébergement **Firebase Hosting**, base **Firestore** (région `nam5`), projet `nuit-sans-fin`.
- **GitHub Actions** : `ci.yml` vérifie chaque push (`main`, `dev`) et chaque PR ; `deploy.yml`
  met en ligne `main`, publie `dev` sur le canal d'aperçu `dev` et crée un aperçu pour chaque PR. Secrets GitHub : `FIREBASE_SERVICE_ACCOUNT_NUIT_SANS_FIN` et
  les six `VITE_FIREBASE_*`.
- La config Web Firebase n'est pas un vrai secret (elle finit dans le JS du site) : la sécurité
  repose sur `firestore.rules`.
