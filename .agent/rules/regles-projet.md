---
trigger: always_on
---

<!-- Fichier GÉNÉRÉ depuis AGENTS.md par `npm run agents:sync` : ne pas modifier à la main. -->

# AGENTS.md — règles communes à toutes les IA et à toute l'équipe

> **Fichier source unique.** Tout agent IA (Claude Code, Antigravity/Gemini, Cursor, Windsurf,
> Copilot, Codex…) et tout membre de l'équipe suit ces règles.
> Les copies pour chaque outil (`GEMINI.md`, `.agent/rules/`, `.github/copilot-instructions.md`)
> sont **générées** par `npm run agents:sync` : ne modifie que ce fichier, puis lance la commande.
> `CLAUDE.md` importe ce fichier directement.

## 1. Le projet

- **Événement** : Nuit de l'Info 2026, 20ᵉ édition, du jeudi 3 décembre 16 h 39 au
  **vendredi 4 décembre 8 h 01 (rendu final)**. Équipe de 3 à 6 personnes.
- **Sujet national** (sujet 1 sur 3, résumé du PDF officiel) : en tapant n'importe quoi dans
  une obscure IA, l'équipe a été projetée en 2046 et en revient avec des souvenirs qui
  s'effacent déjà. Mission : créer **le musée des réussites de l'Humanité entre 2006 et 2046**
  — inventions, découvertes et innovations (savants un peu fous, inventeurs du concours Lépine,
  collectifs passionnés, hasards heureux…), avec visites guidées, salles thématiques,
  collections insolites, expositions permanentes ou éphémères. Le musée doit être **ouvert à
  toutes et tous, accessible au plus grand nombre**, transmettre, inspirer et donner envie de
  construire cet avenir. Ton attendu : faire rêver, et s'amuser.
- **Conséquences pour le contenu** : la période exposée va de **2006 à 2046**. De 2006 à 2026 :
  des réussites réelles et sourcées. De 2027 à 2046 : des « souvenirs du futur » imaginés par
  l'équipe, toujours présentés comme de la fiction (voir §8). Le catalogue actuel (inventions
  anciennes) est provisoire et **hors sujet** : à remplacer (rôle `contenu`).
- **Défi visé** : CGI — « All in sur l'expérience utilisateur » (thème : ergonomie et accessibilité).
  Une fonctionnalité inspirée du casino, intégrée au projet principal, qui apporte une vraie valeur,
  avec une composante IA utile, et **sans aucun argent réel**.
  Critères du jury : pertinence, intégration, mécanique casino détournée, composante IA utile,
  qualité de l'expérience (design, fluidité, clarté), qualité technique (code, architecture).
  Bonus : +1 par clin d'œil casino (easter egg, 404 thématisée, mode aléatoire, avatars, sons…)
  et +1 si le site est en ligne (il l'est : déploiement automatique de `main`).
- **Concept : le Casino des Inventions.** Le musée EST un casino en 3D dans le navigateur, visité
  à la première personne (plan « Le Grand Palais » : accueil, salles du Blackjack et de la
  Roulette, bar et machines à sous, salon VIP, reliés par un tapis rouge). Détails : `docs/CONCEPT-JEU.md`.
  Chaque machine est une salle du musée : jouer, c'est faire ressurgir des souvenirs du futur.
  Les jetons se gagnent en apprenant (jamais achetés). L'IA adapte ce que révèlent les machines
  aux intérêts et au niveau du visiteur. Pistes liées au sujet : l'IA « obscure » du voyage
  devient le croupier ; les souvenirs flous se précisent à mesure qu'on joue ; la roue propose
  une visite guidée ; une machine peut accueillir une exposition éphémère.

## 2. Règles d'or (non négociables)

1. **Aucun argent réel**, aucun achat, aucune incitation au jeu d'argent. Les jetons sont virtuels
   et se gagnent en apprenant. Chaque jeu affiche ses vraies probabilités de gain.
2. **La 3D est l'interface du jeu** (pas de vue 2D, choix de l'équipe). Mais tout ce qui compte
   passe aussi par du HTML accessible : les jeux sont des `<dialog>`, la machine visée, le lieu
   et les résultats sont annoncés (`aria-live`), le menu Échap rappelle les touches. Tout se
   joue au clavier seul, sans souris.
3. **Accessibilité d'abord** (c'est le thème du défi) : voir §6.
4. **Site rapide et sobre** : la 3D est chargée à la demande, rendu `frameloop="demand"`,
   modèles glTF < 2 Mo chacun, textures ≤ 1024 px, aucune dépendance lourde sans accord.
5. **Réel sourcé, futur assumé** : chaque réussite réelle (2006–2026) a une source
   (Wikipédia FR au minimum) ; ne jamais inventer une date ou un fait réel (en cas de doute,
   `aVerifier: true`). Les inventions imaginées (2027–2046) portent `fiction: true` et
   l'interface les signale toujours comme « Souvenir du futur », sans ambiguïté possible.
6. **`main` et `dev` sont en ligne** (déployés à chaque push, voir §10) : `npm run check` doit
   passer avant tout commit. Le jeu se développe sur `dev` et ses branches (§10), jamais
   directement sur `main`.
7. **Sécurité** : jamais de secret dans le code, jamais lire ni commiter `.env.local`,
   jamais `git push --force` sur `main`.
8. **Jamais d'attribution IA** dans les commits ou PR (pas de ligne `Co-Authored-By`).
9. **Français partout** : textes, commentaires, noms de fichiers métier, messages de commit.

## 3. Stack (ne pas en changer sans accord de l'équipe)

- React 19.3 + Vite + React Router (`react-router`, pas `react-router-dom`).
  **Ne pas passer React en 19.4** : React Three Fiber 9 ne le supporte pas encore.
- 3D : `three` 0.187 + `@react-three/fiber` 9 + `@react-three/drei` 10. Aucun autre moteur 3D.
- JavaScript (pas de TypeScript). Composants fonctionnels (seule exception : `ErreurBoundary`).
- CSS simple avec variables (`src/styles/theme.css`) : pas de Tailwind, pas de librairie UI.
- Firebase : Firestore (+ Auth si besoin), Hosting via GitHub Actions. Pas de Storage (payant).
- IA : uniquement dans le navigateur, gratuite (voir §7).
- Toute nouvelle dépendance npm est justifiée dans la PR.

## 4. Architecture et zones

```
src/
  casino/                  Salle 3D (React Three Fiber)
    plan.js                Plan du casino : zones, murs, tapis rouge, meubles, places des machines
    Casino.jsx             Canvas, brouillard, placement des machines jouables (allumées)
    Salle.jsx              Bâtiment : sols, murs, tapis rouge, lustres, panneaux
    Decor.jsx              Décor non jouable : machines à sous éteintes, tables, bar, personnages
    Visiteur.jsx           Caméra à la première personne : regard, marche, saut, accroupi
    deplacement.js         Touches, collisions, machine visée (fonctions pures)
    Etiquette.jsx          Panneaux 3D qui s'effacent quand on s'approche
    modeles.js             Modèles low-poly (kits Kenney) : useModele(nom), teintés à la charte
    machines/
      registre.js          Liste des machines actives (une ligne par machine)
      _modele/             Machine vide à copier pour en créer une
      <id>/index.js        Fiche de la machine (nom, mécanique, place dans plan.js…)
      <id>/Modele.jsx      Apparence 3D
      <id>/Jeu.jsx         Le jeu en HTML, affiché dans un panneau accessible
  ia/                      Composante IA (API stable utilisée par les machines)
  data/inventions.js       Catalogue des inventions du musée
  lib/, hooks/             Firebase, progression (jetons, découvertes), utilitaires
  components/              UI partagée : panneau de jeu, menu Échap, mini-carte, barre du casino
  pages/                   Pages ; App.jsx déclare les routes
  styles/                  theme.css (charte) et base.css
public/                    Fichiers servis tels quels (modèles .glb, sons, images)
```

**Ce code vit sur la branche `dev`** (voir §10) : `main` ne porte que les règles communes et la
version stable mise en ligne.

**Une zone = une personne à la fois.** Un agent ne modifie pas la zone d'un autre : il décrit son
besoin dans sa PR ou son résumé. Pour cadrer un agent, commence ta demande par « Rôle : … ».

| Rôle       | Zone                                                                 |
| ---------- | -------------------------------------------------------------------- |
| `machine`  | `src/casino/machines/<id>/` (une machine complète, un auteur)        |
| `scene3d`  | `src/casino/*.jsx` et `*.js` (plan, salle, visiteur), `public/*.glb` |
| `ia`       | `src/ia/`                                                            |
| `contenu`  | `src/data/`                                                          |
| `data`     | `src/lib/`, `src/hooks/`, `firestore.rules`, `firebase.json`         |
| `designer` | `src/styles/`, `src/components/` (apparence), `public/`              |
| `frontend` | `src/pages/`, `src/App.jsx`, `src/components/` (logique)             |
| `reviewer` | lecture seule sur tout le projet                                     |

## 5. Contrats entre zones

1. **Machine** : `machines/<id>/index.js` exporte par défaut
   `{ id, nom, accroche, mecanique, probabilites, position: [x, y, z], rotation, Modele, Jeu }`
   où `Modele` et `Jeu` sont chargés avec `lazy()`. `position` et `rotation` viennent de
   `PLACES` dans `src/casino/plan.js` (façade vers le sud quand `rotation` vaut 0). Elle est active dès qu'elle est ajoutée
   à `registre.js`. `Modele` reçoit `{ actif, survol }`. `Jeu` reçoit `{ fermer }`.
2. **Progression** : uniquement via `useProgression()` (`src/hooks/useProgression.js`) →
   `{ jetons, decouvertes, gagnerJetons(n), depenserJetons(n) → booléen, enregistrer(id, resultat) }`
   avec `resultat` ∈ `'vu' | 'reussi' | 'rate'`. Les jetons ne sont jamais négatifs.
3. **Inventions** : uniquement via `src/data/inventions.js` (`INVENTIONS`, `getInvention(id)`,
   `CATEGORIES`, `formaterAnnee(annee)`). Schéma au §8.
4. **IA** : les machines appellent seulement les fonctions de `src/ia/index.js`, jamais une
   librairie de modèle directement. Toute fonction IA a un repli sans modèle.
5. **Couleurs, polices, espacements** : uniquement via les variables de `theme.css`,
   y compris en 3D (lire les variables `--casino-*` avec `useCouleursCasino()`).
6. **Firestore** : les pages et machines n'importent jamais `firebase/*` ; elles passent par
   `src/lib/` ou `src/hooks/`. Nouvelle collection = règle dans `firestore.rules` + ligne au §9.
7. **Nouvelle page** : fichier dans `src/pages/`, `<Route>` dans `App.jsx`, lien dans `Layout.jsx`.

## 6. Accessibilité et ergonomie (thème du défi : c'est noté)

- Tout est utilisable **au clavier**, avec un focus visible. Contrôles du jeu : ZQSD (ou ↑ ↓)
  se déplacer, souris (pointeur verrouillé) ou ← → regarder, Maj courir, Espace sauter,
  E (maintenir) s'accroupir, clic / F / Entrée jouer à la machine visée, Échap menu des touches.
  Toute nouvelle touche est ajoutée au menu (`MenuPause.jsx`) et à `docs/CONCEPT-JEU.md`.
- La 3D est `aria-hidden` : ce qui compte est doublé en HTML (bulle « Jouer » de la machine
  visée, nom du lieu sous la mini-carte, résultats). Sans WebGL, un message l'explique.
- Les panneaux de jeu sont des `<dialog>` : titre, fermeture par Échap, focus rendu à l'ouverture
  et au retour.
- Résultats annoncés avec `aria-live="polite"` (gains, bonnes réponses), pas chaque animation.
- `prefers-reduced-motion` respecté : pas d'animation de caméra, de rouleaux ni de balancement
  de marche.
- Contraste ≥ 4.5:1, cibles cliquables ≥ 44 px, jamais d'information portée par la couleur seule.
- Ambiance sonore (musique lofi, bruits de casino) activée par défaut, choix de l'équipe : elle
  ne démarre qu'au premier geste du visiteur, et un bouton « Son » toujours visible la coupe (choix
  retenu). Les autres sons (ex. Casse-site) restent coupés par défaut. Aucun flash de plus de
  3 fois par seconde.
- Pas de limite de temps imposée. Règles et probabilités affichées avant de jouer.
- Tester à 375 px de large, au zoom 200 %, au clavier seul.

## 7. Composante IA

- **Utile, pas décorative** : elle choisit et adapte le contenu (recommandations, difficulté,
  indices, explications), et l'interface dit ce qu'elle fait.
- **Dans le navigateur, gratuite, sans clé** : rien n'est envoyé à un serveur d'IA.
- **Chargée à la demande**, avec barre de progression, et sur action du visiteur si elle pèse
  plus de 10 Mo. **Toujours un repli** : le site marche sans le modèle.
- Pistes évaluées : embeddings multilingues via `@huggingface/transformers`
  (environ 118 Mo, sur processeur, marche sur tous les PC ; le modèle 23 Mo ne comprend que
  l'anglais) ; LLM local via WebLLM (environ 1 Go, carte graphique WebGPU obligatoire).
- État actuel (branche `dev`) : `src/ia/index.js` expose l'API ; l'implémentation est un repli heuristique
  (privilégie les inventions jamais vues). À remplacer par un vrai modèle sans changer l'API.

## 8. Contenu : schéma d'une invention

Période exposée : **2006 à 2046**. Années distinctes si possible (les quiz comparent les dates).

```js
// Réussite réelle (2006–2026) : sourcée.
{
  id: 'crispr',                // identifiant unique, minuscules, sans accent, jamais modifié
  nom: 'Les ciseaux génétiques CRISPR-Cas9',
  annee: 2012,
  environ: false,              // true = date approximative (« vers 2012 »)
  inventeur: 'Emmanuelle Charpentier et Jennifer Doudna',
  lieu: 'Umeå (Suède) et Berkeley (États-Unis)',
  categorie: 'sante',          // une clé de CATEGORIES
  resume: 'Une phrase claire, écrite par l\'équipe (jamais copiée).',
  source: 'https://fr.wikipedia.org/wiki/CRISPR-Cas9',
  aVerifier: false,            // true si un doute subsiste
}

// Souvenir du futur (2027–2046) : imaginé par l'équipe, signalé comme fiction.
{
  id: 'beton-respirant',
  nom: 'Le béton qui respire',
  annee: 2038,
  inventeur: 'Un collectif de maçons et de biologistes',
  lieu: 'Marseille',
  categorie: 'energie',
  resume: 'Une phrase qui fait rêver, plausible et positive.',
  source: null,                // pas de source pour la fiction
  fiction: true,               // obligatoire : l'interface affiche « Souvenir du futur »
}
```

## 9. Schéma Firestore

| Collection | Champs                                    | Accès                      |
| ---------- | ----------------------------------------- | -------------------------- |
| `messages` | `text` (string ≤ 280), `createdAt` (date) | lecture publique, création |

La progression (jetons, découvertes) est stockée dans le navigateur (`localStorage`).

## 10. Git et travail en équipe

- **Les branches :**
  - `main` : la version stable, en ligne sur <https://nuit-sans-fin.web.app>. On n'y fusionne
    que `dev`, à la fin.
  - `dev` : le jeu en cours et ces règles, mis en ligne à chaque push sur le canal d'aperçu
    Firebase `dev` (lien dans l'onglet Actions de GitHub, tâche Deploy).
  - `dev-casino` : la base du jeu (le casino 3D), partie de `dev`, refusionnée dans `dev`.
  - `dev-cgi`, `dev-cgemini`, `dev-othila`, `dev-eurotunnel`, `dev-mascotte` : une branche par
    défi, parties de `main`, fusionnées dans `dev` quand le défi est prêt.
- Une tâche = une branche `feat/…` ou `fix/…` **créée depuis la branche du défi concerné**
  (`dev-casino` pour le casino), puis une pull request **vers cette branche**. La PR reçoit un
  lien d'aperçu Firebase : on teste dessus avant de fusionner.
- **Rendu : au plus tard vers 7 h 30**, pull request de `dev` vers `main` pour mettre le jeu en
  ligne avant 8 h 01.
- Une règle commune change ? Modifier AGENTS.md sur `dev`, lancer `npm run agents:sync`, puis
  fusionner `dev` dans les branches de travail pour que tout le monde l'ait.
- `git pull --rebase` souvent, petits commits, messages courts à l'impératif.
- Fusionner seulement si la CI est verte.

## 11. Recettes

- **Ajouter une machine** : copier `src/casino/machines/_modele/` vers `machines/<id>/`, remplir
  `index.js`, lui donner une place dans `PLACES` (`src/casino/plan.js` ; pour une machine à sous,
  retirer un emplacement de `MACHINES_DECOR`), ajouter une ligne dans `registre.js`, puis
  vérifier dans la salle : on s'approche, elle s'allume sous le viseur, la bulle « Jouer »
  apparaît, F ouvre le jeu, « Retour dans la salle » ramène en mouvement.
  Exemple complet : `machines/jackpot/`.
- **Modifier le plan** (murs, meubles, zones) : uniquement `src/casino/plan.js` ; l'affichage,
  les collisions et la mini-carte suivent tout seuls.
- **Ajouter une invention** : une entrée dans `src/data/inventions.js`, avec une source.
- **Ajouter un modèle 3D** : fichier `.glb` dans `public/modeles/<kit>/` (style low-poly, kits
  Kenney CC0 en priorité pour garder un seul style), licence notée dans
  `public/modeles/CREDITS.md`, une entrée dans `MODELES` (`src/casino/modeles.js`, avec son
  échelle), puis `useModele(nom)`. Les couleurs de sa palette sont adaptées à la charte
  automatiquement.
- **Bonus casino visés** : 404 « Rien ne va plus », musique et bruits de casino (faits sur
  `dev`), avatars-jetons, code Konami → jackpot, favicon en jeton. Le mode aléatoire « Faites vos
  jeux » a été retiré avec la barre du casino.

## 12. Avant de dire « terminé »

- `npm run check` passe (règles des agents, lint, format, build).
- Testé dans le navigateur : dans la salle, au clavier seul, avec le menu Échap, à 375 px,
  aucune erreur en console.

## 13. Commandes

| Commande              | Effet                                                    |
| --------------------- | -------------------------------------------------------- |
| `npm run dev`         | Serveur de dev sur http://localhost:5173                 |
| `npm run check`       | Vérifie tout (à lancer avant chaque commit)              |
| `npm run format`      | Formate le code                                          |
| `npm run agents:sync` | Régénère les règles de chaque outil IA depuis ce fichier |
| `npm run deploy`      | Déploiement manuel (secours)                             |
