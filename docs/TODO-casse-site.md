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

- [ ] Briques spéciales (résistantes, explosives, qui révèlent un fragment du souvenir…)
- [ ] Bonus et malus (raquette large, multi-balles, balle lente…)
- [ ] Effets de casse visibles (secousse, débris, animation CSS)
- [ ] Plusieurs niveaux ou vitesse croissante (aujourd'hui : un seul mur, vitesse fixe)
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

- [ ] Victoire : gagner des jetons et enregistrer le souvenir via `useProgression()`
      (`gagnerJetons`, `enregistrer`), comme dans `jackpot/Jeu.jsx`
- [ ] Souvenir tiré de `src/data/inventions.js` (aujourd'hui « Le béton qui respire » est écrit
      en dur dans `Jeu.jsx`), un différent par mur
- [x] Sauvegarde : conserver les plaques cassées dans un cookie, y compris au changement de langue
- [x] Couleurs et tailles via les variables CSS du thème

## 6. Qualité et rendu

- [x] `npm run check` passe après la fusion de `dev`
- [ ] Testé : vue 3D, clavier seul, 375 px de large, aucune erreur en console
- [ ] PR `dev-cgemini` → `dev` vers 7 h 00, test sur le lien d'aperçu Firebase
- [ ] Vérifier la version en ligne
- [ ] Rédiger le texte de restitution (lien + comment accéder au jeu) pour le défi national
- [ ] Préparer la démo de 5 min
