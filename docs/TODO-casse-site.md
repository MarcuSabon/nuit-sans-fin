# TODO — Défi mineur « Casse-site »

> Suivi global du défi. Issue : [#19](https://github.com/MarcuSabon/nuit-sans-fin/issues/19).
> Branche : `dev-cgemini` (partie de `main`, fusionnée dans `dev` quand le défi est prêt). Les règles d'AGENTS.md restent prioritaires.

**Le défi** (hub UPPA, thème « Fun ») : revisiter le casse-briques. Les briques peuvent être des
éléments du site, des données ou autre chose. Une seule règle : **on doit casser quelque chose.**
Jugé sur : originalité, qualité de réalisation, mécaniques, plaisir de jeu (présentation de 5 min).

**Échéance** : fusion de `dev-cgemini` dans `dev` au plus tard **vers 7 h 00** (rendu final de `dev` vers `main` à 7 h 30).

## 1. Concept (à trancher en premier)

- [ ] Choisir ce que représentent les briques (idées : les éléments de la page du musée, les
      souvenirs du futur qui s'effacent, les machines du casino…)
- [ ] Choisir l'intégration : une machine du casino (`src/casino/machines/casse-site/`, voir
      la recette « Ajouter une machine » d'AGENTS.md) ou une page à part (`src/pages/`)
- [ ] Valider avec l'équipe que le concept reste dans le ton du musée (aucun contenu offensant)

## 2. Jeu de base

- [ ] Boucle de jeu (`requestAnimationFrame`) : balle, raquette, murs
- [ ] Collisions balle / briques / raquette
- [ ] Briques cassables, score, vies, victoire et défaite
- [ ] Rejouer sans recharger la page

## 3. Mécaniques « fun »

- [ ] Briques spéciales (résistantes, explosives, qui révèlent un souvenir…)
- [ ] Bonus et malus (raquette large, multi-balles, balle lente…)
- [ ] Effets de casse visibles (secousse, débris, animation CSS)
- [ ] Plusieurs niveaux ou difficulté croissante
- [ ] (Optionnel) Sons, avec un bouton pour les couper

## 4. Contrôles et accessibilité

- [ ] Clavier : flèches / Q-D pour la raquette, Espace pour lancer, Échap pour la pause
      (lire `event.code`, pas `event.key`)
- [ ] Souris et tactile
- [ ] Pause accessible, score et vies annoncés aux lecteurs d'écran (`aria-live`)
- [ ] Contrastes suffisants, option « réduire les animations » respectée (`prefers-reduced-motion`)

## 5. Intégration au projet

- [ ] Couleurs et tailles uniquement via `src/styles/theme.css`
- [ ] Lien ou accès depuis le reste du site
- [ ] (Optionnel) Meilleurs scores : `localStorage` d'abord ; Firestore seulement avec une
      règle dans `firestore.rules` (rôle `data`)

## 6. Qualité et rendu

- [ ] `npm run check` passe
- [ ] Testé : clavier seul, 375 px de large, aucune erreur en console
- [ ] PR `dev-cgemini` → `dev`, test sur le lien d'aperçu Firebase
- [ ] Vérifier la version en ligne
- [ ] Rédiger le texte de restitution (lien + comment accéder au jeu) pour le défi national
- [ ] Préparer la démo de 5 min
