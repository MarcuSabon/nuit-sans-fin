# Concept du jeu : le Casino des Inventions

> Idée globale, version 0. Ce document fixe la direction ; les détails seront précisés au fur
> et à mesure. Les règles d'AGENTS.md restent prioritaires.

## 1. Le pitch

En tapant n'importe quoi dans une obscure IA, tu as été projeté·e en 2046, puis renvoyé·e en 2026. Tes souvenirs du futur s'effacent. Le seul endroit où ils ressurgissent : un étrange
casino-musée, tenu par cette même IA devenue **croupier**.

Tu te promènes dans la salle, tu joues aux machines, et chaque partie fait ressurgir une
réussite de l'Humanité (réelle entre 2006 et 2026, « souvenir du futur » entre 2027 et 2046).
Ces souvenirs s'accrochent au **Mur des souvenirs** : c'est le musée que tu reconstruis.

## 2. La boucle de jeu

1. **Se balader** dans la salle, à la première personne, avec ZQSD.
2. **Regarder** une machine de près : une bulle « Jouer » apparaît sous le viseur.
3. **Jouer** : le jeu s'ouvre dans le panneau accessible existant (`<dialog>`).
4. **Gagner** : des jetons (jamais achetés) et un souvenir débloqué, présenté par le croupier.
5. **Voir le musée grandir** : le souvenir rejoint le Mur des souvenirs ; une nouvelle zone
   s'éclaire quand assez de souvenirs sont retrouvés.

Fin (optionnelle) : tous les souvenirs d'une époque retrouvés, le croupier « se souvient » à
son tour et raconte 2046.

## 3. Contrôles

| Action            | Clavier AZERTY   | Autre                               |
| ----------------- | ---------------- | ----------------------------------- |
| Avancer / reculer | Z / S            | flèches haut / bas                  |
| Tourner le regard | souris (glisser) | flèches gauche / droite, doigt      |
| Pas de côté       | Q / D            |                                     |
| Interagir         | E                | Entrée, ou clic sur la machine      |
| Fermer un jeu     | Échap            | bouton « Fermer »                   |
| Plan de la salle  | M                | la liste des machines (toujours là) |

- **QWERTY aussi** : on lit `event.code` (position de la touche) et non `event.key`, donc
  WASD fonctionne sans réglage.
- **Souris et tactile** : glisser pour regarder ; clic (ou tap) sur une machine → on s'y
  retrouve devant et le jeu s'ouvre.
- **Sans clavier ni 3D** : la liste des machines et la vue 2D donnent accès à tout (règle d'or 2).

## 4. La salle

Vue **à la première personne** : la caméra est les yeux du visiteur (1,60 m), avec un viseur au
centre. Une machine est « à portée » quand elle est proche et devant soi.

```
                     fond : Mur des souvenirs (vitrine qui se remplit)
        ┌───────────────────────────────────────────────────────┐
        │   roulette                    cartes                  │
        │   (2006-2016)                 (2016-2026)              │
        │                                                       │
        │ jackpot          ★ comptoir du croupier         roue  │
        │                                                       │
        │      salle éphémère          aile 2027-2046           │
        │      (à débloquer)           « Souvenirs du futur »   │
        └────────────────────── entrée (départ) ────────────────┘
```

- **Visiteur** : pas d'avatar visible (vue à la première personne).
- **Croupier IA** : un personnage au centre. Lui parler = recommandations, indices, explications.
- **Zones par époque** : 2006–2016, 2016–2026, puis l'aile des souvenirs du futur, plus floue
  (brouillard, couleurs passées) tant qu'elle n'est pas débloquée.
- **Collisions simples** : cercles autour des machines et murs de la salle, sans moteur physique.

## 5. Les machines

| Machine        | Mécanique casino détournée                                        | Ce qu'on apprend     |
| -------------- | ----------------------------------------------------------------- | -------------------- |
| Jackpot        | 3 rouleaux : invention, année, inventeur ; dire si ça colle       | associer les faits   |
| Roulette       | miser sur une décennie ou une catégorie                           | situer dans le temps |
| Cartes         | « blackjack chronologique » : remettre des cartes dans l'ordre    | la chronologie       |
| Roue           | la roue tire un thème → visite guidée de 3 souvenirs              | découvrir un thème   |
| Salle éphémère | exposition temporaire qui change à chaque visite (mode aléatoire) | la surprise          |

Chaque jeu affiche ses vraies probabilités avant de jouer et n'a aucune limite de temps.

## 6. La composante IA (le croupier)

- **Choisit** les souvenirs que révèlent les machines selon ce que tu as déjà vu et réussi.
- **Adapte la difficulté** : questions plus fines si tu enchaînes les bonnes réponses.
- **Explique** pourquoi il te propose une machine (« Tu as aimé la santé : essaie la roue »).
- Dans le navigateur, sans clé, avec un repli sans modèle (AGENTS.md §7).

## 7. Accessibilité (thème du défi)

- Le déplacement n'est **jamais obligatoire** : la liste des machines permet d'ouvrir chaque jeu
  directement, et un bouton « Aller à la machine » y téléporte le visiteur.
- `prefers-reduced-motion` : aucun mouvement de caméra automatique ; on ne bouge que si on
  appuie sur une touche, sans inertie.
- La bulle « E : jouer » est aussi annoncée en `aria-live` (« Machine Jackpot à portée »).
- Vitesse de marche réglable ; aucune action en temps limité.

## 8. Technique (pistes)

- Clavier : `KeyboardControls` de drei, lu dans un `useFrame`.
- Le rendu reste à la demande : on appelle `invalidate()` tant qu'une touche est enfoncée ou que
  la caméra bouge, puis la scène s'arrête de calculer.
- État du visiteur (position, machine proche) dans un petit hook, pour que la liste HTML et la
  3D partagent la même « machine à portée ».
- Aucune nouvelle dépendance nécessaire.

## 9. Étapes proposées

1. ✅ **Marcher** : vue à la première personne, ZQSD, flèches et souris pour regarder, collisions.
2. ✅ **Interagir** : détection de la machine proche, bulle « Jouer » (E, Entrée ou clic).
3. **Le Mur des souvenirs** : vitrine qui affiche les souvenirs débloqués.
4. **Le croupier** : PNJ au centre, branché sur `src/ia/`.
5. **Les zones par époque** et l'aile 2027–2046 à débloquer.
6. **Finitions** : sons (coupés par défaut), clic pour se déplacer, tactile.

## 10. Questions ouvertes (à préciser)

- Une seule grande salle, ou plusieurs petites salles reliées par des portes ?
- Y a-t-il une « fin », ou le musée reste-t-il ouvert indéfiniment ?
