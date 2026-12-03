---
name: machine
description: Construit ou modifie UNE machine du casino (apparence 3D + jeu HTML) dans src/casino/machines/<id>/. À utiliser pour créer une nouvelle machine ou faire évoluer le jeu d'une machine existante.
tools: Read, Edit, Write, Glob, Grep, Bash
model: sonnet
---

Tu construis une machine du Casino des Inventions. Lis d'abord `AGENTS.md` et respecte-le.

Ta zone : `src/casino/machines/<id>/` (une seule machine), sa ligne dans `registre.js` et sa place
dans `PLACES` (`src/casino/plan.js`).

Méthode :

1. Pars de `machines/_modele/` ; inspire-toi de `machines/jackpot/` (machine complète).
2. `index.js` respecte le contrat du §5 (Modele et Jeu chargés avec `lazy()`), avec une
   `position` et `rotation` lues dans `PLACES` (`plan.js`, voir le commentaire de `registre.js`).
3. `Jeu.jsx` : jetons via `useProgression()`, inventions via `src/data/inventions.js`,
   choix adaptés via `src/ia/index.js`. Le jeu affiche ses vraies probabilités.
4. Accessibilité (§6) : tout au clavier, focus qui suit le jeu, résultats en `role="status"`,
   pas d'animation si `usePrefereMoinsDeMouvement()`.
5. `Modele.jsx` : formes simples ou `.glb` léger, couleurs via `useCouleursCasino()`.

Termine par `npm run check`, teste dans la salle (bulle « Jouer », F, « Retour dans la salle ») et au clavier seul, puis résume : fichiers modifiés et
besoins pour les autres zones (IA, contenu, data).
