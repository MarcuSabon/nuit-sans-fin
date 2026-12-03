# TODO — Défi mineur « Casse-site »

> Suivi global du défi. Issue : [#19](https://github.com/MarcuSabon/nuit-sans-fin/issues/19).
> Branche : `dev-cgemini` (partie de `main`, fusionnée dans `dev` quand le défi est prêt).
> Les règles d'AGENTS.md restent prioritaires.

**Le défi** (hub UPPA, thème « Fun ») : revisiter le casse-briques. Les briques peuvent être des
éléments du site, des données ou autre chose. Une seule règle : **on doit casser quelque chose.**
Jugé sur : originalité, qualité de réalisation, mécaniques, plaisir de jeu (présentation de 5 min).

**Échéance** : fusion de `dev-cgemini` dans `dev` au plus tard **vers 7 h 00** (rendu final de
`dev` vers `main` à 7 h 30).

**Code** : machine du casino `src/casino/machines/casse-site/` (`Jeu.jsx`, `mur.js`,
`Modele.jsx`, `index.js`, `jeu.css`, `textes.js`).

## 1. Concept et intégration

- [x] Concept : briser les plaques du musée fait réapparaître un souvenir du futur
- [x] Intégration : une machine du casino (inscrite dans `registre.js`, placée dans `plan.js`)
- [x] Accès depuis la liste des machines et interface en français et en anglais
- [ ] Valider avec l'équipe que le concept reste dans le ton du musée (aucun contenu offensant)

## 2. Jeu de base

- [x] Boucle de jeu (`requestAnimationFrame`, pas fixe) : balle, raquette, murs
- [x] Collisions balle / plaques / raquette (angle selon le point d'impact)
- [x] 24 plaques cassables, score, 3 vies, victoire et défaite
- [x] Rejouer sans recharger la page, réinitialiser le mur
- [x] Plaques cassées conservées d'une visite à l'autre

## 3. Mécaniques « fun » (originalité et plaisir de jeu : critères du jury)

- [x] Briques spéciales : rangée du haut renforcée (2 coups, fissure visible), 2 plaques explosives (✸) qui fissurent leurs voisines
- [ ] Bonus et malus (raquette large, multi-balles, balle lente…)
- [x] Effets de casse : éclat animé à chaque plaque brisée (coupé si `prefers-reduced-motion`)
- [x] Vitesse croissante (×1 → ×1,5 selon les plaques cassées, affichée) et « Nouveau mur » après une victoire
- [ ] Plusieurs niveaux avec des dispositions de plaques différentes
- [ ] (Optionnel) Sons, avec un bouton pour les couper

## 4. Contrôles et accessibilité

- [x] Clavier : flèches / Q-D (`event.code`), Espace pour lancer, Échap pour la pause
- [x] Souris et tactile
- [x] Pause automatique quand l'onglet est masqué
- [x] Score et vies annoncés aux lecteurs d'écran (`role="status"`)
- [x] Mode tour par tour (choisir une plaque dans une liste), activé d'office si
      `prefers-reduced-motion`
- [ ] Vérifier les contrastes (plaques, balle, raquette sur le fond)

## 5. Intégration au casino

- [x] Victoire : gagner des jetons (+3) et enregistrer le souvenir via `useProgression()`
      (`gagnerJetons`, `enregistrer`), comme dans `jackpot/Jeu.jsx`
- [x] Souvenir tiré de `src/data/inventions.js` par l'IA (`tirerInventions`, jamais vus privilégiés, indice de catégorie affiché), un différent par mur, traduit via `useContenus()`
- [ ] Le catalogue actuel est provisoire (inventions anciennes) : le jeu suivra tout seul quand le
      rôle `contenu` aura ajouté les réussites 2006–2046
- [x] Sauvegarde : passer du cookie au `localStorage`, comme le reste de la progression (AGENTS.md),
      y compris au changement de langue
- [x] Couleurs et tailles via les variables CSS du thème

## 6. Qualité et rendu

- [x] `npm run check` passe après la fusion de `dev`
- [ ] Testé : vue 3D, clavier seul, 375 px de large, aucune erreur en console
- [ ] PR `dev-cgemini` → `dev` vers 7 h 00, test sur le lien d'aperçu Firebase
- [ ] Vérifier la version en ligne
- [ ] Rédiger le texte de restitution (lien + comment accéder au jeu) pour le défi national
- [ ] Préparer la démo de 5 min
