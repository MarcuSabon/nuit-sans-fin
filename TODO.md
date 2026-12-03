# TODO — Casino des Inventions

Suivi partagé des défis. Chaque bloc conserve ses responsables et ses validations.

## TODO — Défi mascotte CESI Arras

Défi : [Faire revenir une mascotte d'antan](https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a).
Cadrage, choix d'interface et plan : [README mascotte](docs/mascotte/README.md).
Règles de travail : [AGENTS.md](AGENTS.md).

**État : développement et bonus réalisés ; 12 tests Node, dont le terminal, et 14 scénarios navigateur.**
La demande de réalisation autonome couvre les zones et dépendances de ce chantier.
L'écoute manuelle avec un lecteur d'écran et les opérations finales de rendu restent identifiées.
Les choix techniques et visuels retenus sont décrits dans la [fiche M0](docs/mascotte/cadrage.md).

### Comment utiliser cette liste

- Suivre l'ordre des lots ; chaque lot doit laisser le casino utilisable.
- Affecter un responsable à chaque lot et réserver les zones concernées avant de modifier le code.
- `P0` : nécessaire à la première version ; `P1` : amélioration après validation du socle.
- Pour le partage de ce travail, utiliser `dev-mascotte`. Pour les prochaines tâches de code,
  créer les branches `feat/…` ou `fix/…` depuis la branche du défi, conformément à AGENTS.md,
  puis des PR vers `dev-mascotte`. La contribution reprend le socle récent de `dev`.
- Exécuter `npm run check` avant chaque commit. Ne pas modifier les règles communes pour
  contourner une difficulté d'intégration.

### Vue d'ensemble et dépendances

| Lot                 | Priorité | Durée indicative       | Dépend de                    | Résultat attendu                                    |
| ------------------- | -------- | ---------------------- | ---------------------------- | --------------------------------------------------- |
| M0 — Cadrage        | P0       | 20 min                 | Rien                         | Scénario, responsabilités et événements définis.    |
| M1 — Aide manuelle  | P0       | 45 min                 | M0                           | Mascotte accessible dans le menu et le jeu.         |
| M2 — Contrôles      | P0       | 45 min                 | M1                           | Réduction, silence, fréquence et stockage.          |
| M3 — Contextes      | P0       | 75 min                 | M2                           | Réactions aux trois situations réelles.             |
| M4 — Actions utiles | P0       | 45 min                 | M3                           | Raccourcis opérationnels sans effets involontaires. |
| M5 — Recette        | P0       | 60 min                 | M4 + correctifs transversaux | Fonctionnalité intégrée et vérifiée.                |
| M6 — Livraison      | P0       | 30 min                 | M5                           | PR, aperçu et démonstration prêts.                  |
| M7 — Bonus          | P1       | Selon le temps restant | M6                           | Enrichissement sans compromettre le socle.          |

Budget de base : **5 h 20**, hors attente de revue et marge de correction.

### M0 — Cadrer la contribution

Responsabilité : chantier mascotte, pris en charge dans cette réalisation.

Livrable : [fiche de cadrage M0](docs/mascotte/cadrage.md) et
[étude originale des expressions](docs/mascotte/memo-expressions.svg).

- [x] **M0.1** Choisir le nom, la silhouette et les trois expressions de Mémo ; conserver un dessin original.
- [x] **M0.2** Rédiger les textes d'accueil, de manque de jetons, de bonne réponse et de mauvaise réponse.
- [x] **M0.3** Confirmer les trois contextes retenus : arrivée, solde insuffisant et réponse validée.
- [x] **M0.4** Définir les données d'un événement : type, identifiant unique, machine, partie et résultat utiles.
- [x] **M0.5** Définir comment le Jackpot signale une réponse réellement validée, sans modifier les propriétés contractuelles de `Jeu`.
- [x] **M0.6** Définir les actions exposées : ouvrir le Jackpot, atteindre le secours et atteindre les fiches révélées.
- [x] **M0.7** Réserver les zones `src/components/`, `src/pages/`, `src/hooks/`, `src/lib/`, styles et Jackpot avec leurs responsables.
- [x] **M0.8** Identifier les personnes qui rétablissent le parcours HTML et remplacent le catalogue provisoire ; suivre ces dépendances séparément.

La réalisation autonome demandée prend en charge les zones de Mémo, les adaptations du
Jackpot, la Roue, la navigation HTML et le catalogue. Aucun travail n'est attribué à un autre membre.

**Critère de sortie :** chaque message a une source d'état réelle, chaque bouton une action définie,
et les responsabilités sont connues. Aucune dépendance à un modèle IA pour commencer.

### M1 — Construire une aide manuelle accessible

Responsabilité : chantier mascotte, interface et dessin. Fichiers proposés dans le README mascotte.

- [x] **M1.1** Créer `public/mascotte/memo.svg`, léger, avec provenance documentée si une ressource externe est utilisée.
- [x] **M1.2** Créer `Mascotte.jsx` avec un bouton nommé « Aide de Mémo », un texte, une action principale et une fermeture.
- [x] **M1.3** Séparer le dessin décoratif du contenu : dessin masqué aux lecteurs d'écran, commandes avec noms accessibles.
- [x] **M1.4** Créer le contexte partagé et `useMascotte()` pour conserver un seul état entre menu et panneau de jeu.
- [x] **M1.5** Intégrer la première aide dans `MenuPause.jsx`, sur demande explicite du visiteur.
- [x] **M1.6** Prévoir une surface dans `PanneauMachine.jsx`, à l'intérieur du `<dialog>` natif.
- [x] **M1.7** Ne rendre qu'une surface interactive à la fois ; ne pas dupliquer les identifiants HTML.
- [x] **M1.8** Ajouter le style via les variables de `theme.css` : focus visible, contraste d'au moins 4,5:1 et cibles d'au moins 44 px.
- [x] **M1.9** Permettre l'ouverture et la fermeture par clavier, sans piège de focus et sans fermer le jeu par erreur.
- [x] **M1.10** Utiliser `usePrefereMoinsDeMouvement()` : visuel statique lorsque cette préférence est active.
- [x] **M1.11** Garder tous les messages compréhensibles sans son et sans se fier uniquement à une couleur ou une expression.

**Critère de sortie :** dans le menu puis dans le dialogue du Jackpot, ouvrir, lire et fermer
l'aide au clavier. Le jeu reste utilisable lorsque l'aide est fermée.

### M2 — Donner le contrôle et mémoriser les choix

Responsabilité : chantier mascotte, interface et stockage.

- [x] **M2.1** Créer un panneau de réglages dépliable dans la surface active, sans empilement de dialogues.
- [x] **M2.2** Ajouter « Réduire / Déployer » ; un message automatique ne doit jamais redéployer une mascotte réduite.
- [x] **M2.3** Ajouter « Faire taire / Réactiver » pour couper toutes les suggestions automatiques.
- [x] **M2.4** Ajouter le choix de fréquence « À la demande / Discrète / Bavarde » avec une explication courte.
- [x] **M2.5** Appliquer les valeurs initiales proposées : déployée, suggestions actives, fréquence discrète.
- [x] **M2.6** Créer `preferencesMascotte.js` en réutilisant `lireJSON()` et `ecrireJSON()`.
- [x] **M2.7** Enregistrer les trois réglages sous `casino-inventions:mascotte:v1`, sans toucher à la clé de progression.
- [x] **M2.8** Valider types et valeurs à la lecture ; ignorer les données invalides et revenir aux valeurs initiales.
- [x] **M2.9** Conserver les changements en mémoire si `localStorage` refuse les accès ; ne pas bloquer l'application.
- [x] **M2.10** Ajouter « Réinitialiser mes réglages », sans effacer jetons ni découvertes.
- [x] **M2.11** Maintenir l'accès volontaire à l'aide et aux réglages lorsque Mémo est réduit ou silencieux.
- [x] **M2.12** À la fermeture des réglages, rendre le focus à leur bouton ; ne pas reprendre automatiquement la souris.

**Critère de sortie :** recharger conserve les réglages. Le silence coupe les suggestions,
mais une demande explicite d'aide fonctionne. Le stockage bloqué ne produit pas d'erreur.

### M3 — Réagir à trois situations et maîtriser la fréquence

Responsabilité : chantier mascotte, intégration et Jackpot.

#### M3-A — Politique commune de messages

- [x] **M3.1** Séparer le choix du message de son affichage pour pouvoir tester les règles sans la 3D.
- [x] **M3.2** Appliquer l'ordre des filtres : silence, fréquence à la demande, réduction, contexte autorisé, déduplication et délai minimal.
- [x] **M3.3** En mode discret, laisser au moins 60 secondes entre deux suggestions ; 20 secondes en mode bavard.
- [x] **M3.4** Ne pas créer de minuterie qui parle sans événement ; les délais limitent les interventions possibles.
- [x] **M3.5** Ne pas compter une aide demandée comme une obligation d'attendre avant de recevoir une autre aide demandée.
- [x] **M3.6** N'afficher qu'un message, sans file accumulée ; ignorer ceux dont le contexte n'est plus valable.
- [x] **M3.7** En cas de concurrence, privilégier le blocage de solde, puis le résultat, puis l'accueil.
- [x] **M3.8** Ne pas voler le focus, verrouiller/déverrouiller la souris ou ouvrir un panneau sur une suggestion automatique.
- [x] **M3.9** Suspendre les interventions pendant les rouleaux, la question et une saisie ; nettoyer les abonnements au démontage.
- [x] **M3.10** Laisser au visiteur le temps de lire : pas de disparition automatique imposée.

#### M3-B — Accueil

- [x] **M3.11** Déclencher l'accueil à la première présentation du menu de visite, pas à chaque rendu React.
- [x] **M3.12** Limiter l'accueil à une fois par session et vérifier le comportement sous `StrictMode`.
- [x] **M3.13** Présenter le rôle de Mémo et proposer de découvrir le Jackpot ; ne pas diriger vers un jeu en construction.

#### M3-C — Solde insuffisant

- [x] **M3.14** Lire le solde via `useProgression()`, sans importer directement le stockage de progression.
- [x] **M3.15** Déclencher l'aide uniquement si le Jackpot est dans une phase où le secours gratuit est disponible et le solde inférieur à un.
- [x] **M3.16** Expliquer le bouton de secours existant ; ne pas attribuer de jetons depuis la mascotte.
- [x] **M3.17** Invalider cette aide si le solde remonte ou si le visiteur quitte la machine.

#### M3-D — Réponse au quiz

- [x] **M3.18** Recevoir un événement de réponse avec identifiant unique ; ne pas déduire une partie des compteurs globaux.
- [x] **M3.19** Réagir une seule fois même si le jeu enregistre plusieurs inventions pour une réponse.
- [x] **M3.20** Distinguer bonne et mauvaise réponse, avec un ton encourageant et sans culpabilisation.
- [x] **M3.21** Utiliser les inventions et le résultat transmis par le jeu, sans inventer de date ou d'explication factuelle.
- [x] **M3.22** Éviter la répétition du résultat dans deux régions `aria-live` ; coordonner avec l'annonce existante du Jackpot.
- [x] **M3.23** Vérifier qu'un rechargement, une réouverture ou la synchronisation d'un autre onglet ne simule pas une nouvelle réponse.

**Critère de sortie :** reproduire les trois contextes dans le vrai casino, en espaçant les
événements selon le réglage choisi. Aucun contexte ne dépend d'un bouton de démonstration public.

### M4 — Relier les messages à des actions utiles

Responsabilité : chantier mascotte, intégration et Jackpot.

- [x] **M4.1** Relier « Découvrir le Jackpot » à l'ouverture de son panneau existant avec les règles et probabilités.
- [x] **M4.2** Ne pas miser, lancer les rouleaux ou verrouiller la souris en ouvrant cette aide.
- [x] **M4.3** Donner au bouton de secours une cible stable, convenue avec l'auteur du jeu.
- [x] **M4.4** Faire que « Aller aux jetons gratuits » place le focus sur ce bouton ; laisser le visiteur valider le crédit.
- [x] **M4.5** Après validation du secours, actualiser la suggestion pour ne plus présenter un blocage résolu.
- [x] **M4.6** Rendre les fiches révélées accessibles au focus programmatique sans ajouter un arrêt Tab inutile.
- [x] **M4.7** Relier « Relire les inventions » aux fiches de la partie active et préserver leurs liens sources.
- [x] **M4.8** Vérifier que les fictions portent toujours « Souvenir du futur » lorsque le nouveau catalogue sera intégré.
- [x] **M4.9** Revalider chaque action au clic : panneau fermé, partie remplacée ou solde modifié doivent annuler une action périmée proprement.
- [x] **M4.10** Vérifier les raccourcis dans le parcours HTML et sans WebGL avec le responsable frontend.

**Critère de sortie :** partir d'un solde nul, atteindre le vrai secours par l'aide puis
valider une fois : le crédit est de trois jetons. Afficher l'aide seule ne change pas le solde.

### M5 — Fiabiliser et effectuer la recette

Responsabilité : recette du chantier mascotte ; résultats détaillés dans [recette.md](docs/mascotte/recette.md).

#### Vérifications fonctionnelles ciblées

- [x] **M5.1** Tester la lecture des préférences : clé absente, JSON invalide, types incorrects et valeurs inconnues.
- [x] **M5.2** Tester les filtres : silence, à la demande, réduction, délai, priorité et événement déjà traité.
- [x] **M5.3** Tester les limites de délai juste avant et à l'instant autorisé, avec une horloge contrôlée.
- [x] **M5.4** Tester qu'un événement périmé n'est pas réaffiché après un changement de contexte.
- [x] **M5.5** Tester les réouvertures et démontages : pas d'écouteurs dupliqués ni de nouvelle félicitation.
- [x] **M5.6** Utiliser quelques tests de logique pure avec les outils existants ou le lanceur Node si adapté ; éviter une nouvelle dépendance lourde.

#### Recette dans le navigateur

- [x] **M5.7** Parcourir accueil, aide, Jackpot, résultat et réglages avec Tab, Maj+Tab, Entrée, Espace et Échap.
- [x] **M5.8** Vérifier le retour du focus après fermeture et l'absence de déplacement du focus sur une suggestion.
- [x] **M5.9** Vérifier qu'utiliser Mémo ne déclenche ni marche, ni saut, ni ouverture involontaire d'une machine.
- [x] **M5.10** Dans le dialogue du jeu, vérifier que les boutons de Mémo sont accessibles et que la surface extérieure n'est pas active.
- [x] **M5.11** Depuis une visite avec pointeur verrouillé, appuyer sur Échap puis accéder à l'aide ; aucune reprise automatique de la souris.
- [ ] **M5.12** Tester avec un lecteur d'écran : noms de commandes, ordre de lecture, messages utiles et absence d'annonces en double. Vérification de l'arbre accessible et audit axe réalisés ; écoute vocale manuelle restante.
- [x] **M5.13** Tester à 375 px de large et au zoom 200 % : aucun bouton de jeu, fermeture ou réglage masqué.
- [x] **M5.14** Tester avec mouvement réduit, puis changer cette préférence pendant la visite ; vérifier l'arrêt des animations de Mémo.
- [x] **M5.15** Tester sans son et vérifier le contraste ainsi que les cibles de 44 px.
- [x] **M5.16** Modifier les réglages, recharger et vérifier leur conservation ; répéter avec stockage bloqué.
- [x] **M5.17** Faire plusieurs actions rapprochées pour vérifier le plafond de fréquence ; vérifier aussi « À la demande » et le silence.
- [x] **M5.18** Vérifier le cas sans WebGL et la navigation HTML une fois le correctif frontend intégré.
- [x] **M5.19** Vérifier que les informations et actions restent accessibles lorsque Mémo est réduit ou silencieux.
- [x] **M5.20** Vérifier l'absence d'erreurs console et de requêtes vers un service d'IA ou une nouvelle base de données.

**Critère de sortie :** renseigner la recette du README mascotte avec les résultats réellement
observés. Toute dépendance encore manquante est explicitement signalée avant intégration finale.

### M6 — Préparer la démonstration et livrer

Responsabilité : livraison de la contribution sur `dev-mascotte`, puis intégration d'équipe.

- [x] **M6.1** Préparer une visite de démonstration sans anciennes préférences ; garder la visite normale intacte.
- [x] **M6.2** Préparer un profil de test à zéro jeton avec les outils de développement, sans commande de triche publique.
- [x] **M6.3** Répéter une démonstration courte : accueil, aide au Jackpot, résultat, secours, réduction, silence et fréquence.
- [x] **M6.4** Recharger pour montrer que les préférences sont conservées et que Mémo respecte le silence.
- [x] **M6.5** Montrer l'utilisation clavier et le rendu sans animation ; expliquer les limites encore présentes.
- [x] **M6.6** Exécuter `npm run check` sur la version finale avant commit ; corriger toute régression introduite.
- [x] **M6.7** Faire une PR vers `dev-mascotte` avec résumé des changements, preuves de vérification et dépendances restantes.
- [x] **M6.8** Attendre une CI verte et vérifier le véritable aperçu Firebase de la PR.
- [x] **M6.9** Reporter l'URL de l'aperçu et le parcours final dans le README mascotte.
- [ ] **M6.10** Coordonner la fusion dans `dev`, puis la livraison finale `dev` vers `main` avec l'équipe.
- [ ] **M6.11** Vérifier l'application publiée et les modalités de remise du défi sur l'espace officiel de l'équipe.
- [x] **M6.12** Mettre à jour le statut des documents et cocher uniquement ce qui est livré et vérifié.

**Critère de sortie :** les cinq exigences du défi sont démontrables sur l'aperçu vérifié,
et la personne chargée du rendu connaît l'URL et le scénario à présenter.

### M7 — Bonus, uniquement après le socle

- [x] **M7.1 — P1** Ajouter des expressions et transitions légères, désactivées en mouvement réduit.
- [x] **M7.2 — P1** Accompagner une autre machine uniquement lorsqu'elle est réellement jouable.
- [x] **M7.3 — P1** Ajouter un mode de comparaison volontairement bavard, activé explicitement et immédiatement désactivable.
- [x] **M7.4 — P1** Vérifier que ce mode conserve silence, réduction et absence d'interruption pendant les questions.
- [x] **M7.5 — P1** Étudier une recommandation via `src/ia/index.js` si le chantier IA est prêt, avec repli déterministe et sans changer son API.

En cas de retard, supprimer les bonus et limiter les expressions visuelles. Conserver les trois
contextes, l'aide utile, les réglages persistants et l'accessibilité dans la première version.

---

## Défi Othila Academy « curl-moi ça »

Le terminal est l'entrée texte du **Casino des Inventions**. En 2026, le croupier accueille un
visiteur revenu de 2046 qui cherche à retrouver ses souvenirs. Le jury pourra parcourir les mêmes
inventions que les joueurs du navigateur et épingler un souvenir sur un mur visible des deux côtés.

### Organisation à deux

- `dev-othila` est la branche commune du défi. Ce fichier y sert de tableau de suivi.
- `dev-othila-yahya` est la branche de travail de Yahya. Le binôme crée sa branche depuis
  `dev-othila` après l'intégration du casino.
- Indiquer qui prend chaque tâche dans ce fichier et la cocher après vérification. Fusionner chaque
  étape vérifiée par PR vers `dev-othila`. Le travail HTTP et le contenu peuvent avancer en parallèle.

### Tickets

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

### Contrat de l'accueil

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
