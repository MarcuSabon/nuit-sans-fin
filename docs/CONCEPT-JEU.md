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

| Action            | Clavier AZERTY                    | Autre                          |
| ----------------- | --------------------------------- | ------------------------------ |
| Avancer / reculer | Z / S                             | flèches haut / bas             |
| Tourner le regard | souris (sans clic)                | flèches gauche / droite, doigt |
| Pas de côté       | Q / D                             |                                |
| Sauter            | Espace                            |                                |
| S'accroupir       | E (maintenir)                     |                                |
| Interagir         | clic (machine, fée ou personnage) | F, Entrée, bouton « Jouer »    |
| Appeler la fée    | M                                 | deux fois M pour discuter      |
| Quitter un jeu    | bouton « ← Retour dans la salle » | Échap                          |
| Menu des touches  | Échap                             |                                |

- **QWERTY aussi** : on lit `event.code` (position de la touche) et non `event.key`, donc
  WASD fonctionne sans réglage.
- **Souris** : un premier clic sur la salle « entre » dans la visite (pointeur verrouillé) ; la
  souris tourne alors le regard sans clic, et un clic joue à la machine visée. Échap libère la
  souris. **Tactile** : glisser pour regarder.
- **Pas de vue 2D ni de liste** (choix de l'équipe) : tout se fait dans la salle 3D. Sans
  WebGL, un message invite à changer de navigateur.

## 4. La salle

> **Plan actuel : « Le Grand Palais »** (carte de l'équipe), décrit dans `src/casino/plan.js` :
> hall d'entrée et accueil au sud, salle du Blackjack à l'ouest, salle de la Roulette à l'est,
> Bar Lounge et machines à sous au centre, salon VIP et coffre-fort au nord, reliés par un
> tapis rouge. Le schéma ci-dessous est l'idée de départ.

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

| Machine        | Mécanique casino détournée                                            | Ce qu'on apprend     |
| -------------- | --------------------------------------------------------------------- | -------------------- |
| Jackpot        | 3 rouleaux : invention, année, inventeur ; dire si ça colle           | associer les faits   |
| Roulette       | la bille tombe sur une invention, on mise sur son époque (1 sur 4)    | situer dans le temps |
| Cartes         | « plus tôt ou plus tard ? » : placer chaque carte, compte affiché     | la chronologie       |
| Roue           | la roue (parts selon tes goûts) tire un thème → visite de 3 souvenirs | découvrir un thème   |
| Salle éphémère | exposition temporaire qui change à chaque visite (mode aléatoire)     | la surprise          |

Chaque jeu affiche ses vraies probabilités avant de jouer et n'a aucune limite de temps.

## 6. La composante IA (le croupier)

- **Choisit** les souvenirs que révèlent les machines selon ce que tu as déjà vu et réussi.
- **Adapte la difficulté** : questions plus fines si tu enchaînes les bonnes réponses.
- **Explique** pourquoi il te propose une machine (« Tu as aimé la santé : essaie la roue »).
- Dans le navigateur, sans clé, avec un repli sans modèle (AGENTS.md §7).

## 7. Accessibilité (thème du défi)

- `prefers-reduced-motion` : aucun mouvement de caméra automatique ; on ne bouge que si on
  appuie sur une touche, sans inertie. L'arrivée en navette (quai puis wagon) est sautée, mais
  le menu du hall propose « Commencer sur le quai » (ou `?quai=1` dans l'adresse).
- La bulle « Jouer » est aussi annoncée en `aria-live` (« Machine Jackpot à portée »).
- Vitesse de marche réglable ; aucune action en temps limité.

## 8. Technique (pistes)

- Clavier et souris : écouteurs natifs (Pointer Lock pour la souris), lus dans un `useFrame`.
- Le rendu reste à la demande : on appelle `invalidate()` tant qu'une touche est enfoncée ou que
  la caméra bouge, puis la scène s'arrête de calculer.
- Aucune nouvelle dépendance nécessaire.

## 9. Étapes proposées

1. ✅ **Marcher** : vue à la première personne, ZQSD, flèches et souris pour regarder, collisions.
2. ✅ **Interagir** : machine visée au viseur, bulle « Jouer » (clic, F ou Entrée).
3. **Le Mur des souvenirs** : vitrine qui affiche les souvenirs débloqués.
4. **Le croupier** : PNJ au centre, branché sur `src/ia/`.
5. **Les zones par époque** et l'aile 2027–2046 à débloquer.
6. **Finitions** : sons (coupés par défaut), déplacement au tactile.

## 10. Questions ouvertes (à préciser)

- Une seule grande salle, ou plusieurs petites salles reliées par des portes ?
- Y a-t-il une « fin », ou le musée reste-t-il ouvert indéfiniment ?
