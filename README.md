# 🎰 Le Casino des Inventions

Projet de la **Nuit de l'Info 2026** (rendu le vendredi 4 décembre à 8 h 01).
Sujet : le musée des réussites de l'Humanité entre 2006 et 2046 (souvenirs d'un voyage en 2046).
Défi visé : **CGI — « All in sur l'expérience utilisateur »** (ergonomie et accessibilité).

Le musée est un casino en 3D dans le navigateur : chaque machine est une salle du musée.
On joue pour découvrir des inventions, on apprend pour gagner des jetons. Aucun argent réel.

- **Site en ligne** : <https://nuit-sans-fin.web.app> (mis à jour à chaque push sur `main`)
- **Règles pour toute l'équipe et toutes les IA** : [AGENTS.md](AGENTS.md) — à lire en premier

## Démarrer

```bash
git clone git@github.com:MarcuSabon/nuit-sans-fin.git && cd nuit-sans-fin
npm install
cp .env.example .env.local   # config Firebase : demander à l'équipe (jamais sur Git)
npm run dev                  # http://localhost:5173
```

La page Démo (`/demo`) a besoin de `.env.local` ; le casino fonctionne sans.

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
git switch -c feat/ma-tache     # une branche par tâche
npm run check                   # avant chaque commit
git push -u origin feat/ma-tache  # puis ouvrir une PR : un lien d'aperçu est posté dedans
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
| `npm run check`        | Règles des agents + lint + format + build             |
| `npm run format`       | Formate tout le code                                  |
| `npm run agents:sync`  | Régénère les règles de chaque outil IA                |
| `npm run deploy`       | Déploiement manuel (secours, normalement automatique) |
| `npm run deploy:rules` | Publie les règles de sécurité Firestore               |

## Infrastructure (déjà en place)

- Hébergement **Firebase Hosting**, base **Firestore** (région `nam5`), projet `nuit-sans-fin`.
- **GitHub Actions** : `ci.yml` vérifie chaque push et PR ; `deploy.yml` met en ligne `main` et
  crée un aperçu pour chaque PR. Secrets GitHub : `FIREBASE_SERVICE_ACCOUNT_NUIT_SANS_FIN` et
  les six `VITE_FIREBASE_*`.
- La config Web Firebase n'est pas un vrai secret (elle finit dans le JS du site) : la sécurité
  repose sur `firestore.rules`.
