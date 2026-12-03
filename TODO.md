# TODO — Défi mascotte CESI Arras

Défi : [Faire revenir une mascotte d'antan](https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a).
Cadrage, choix d'interface et plan : [README mascotte](docs/mascotte/README.md).
Règles de travail : [AGENTS.md](AGENTS.md).

**État : cadrage M0.1 à M0.6 réalisé ; coordination M0.7 et M0.8 en attente d'attribution.**
Le développement de la mascotte commence au lot M1. Cocher uniquement après validation.
Les choix techniques et visuels retenus sont décrits dans la [fiche M0](docs/mascotte/cadrage.md).

## Comment utiliser cette liste

- Suivre l'ordre des lots ; chaque lot doit laisser le casino utilisable.
- Affecter un responsable à chaque lot et réserver les zones concernées avant de modifier le code.
- `P0` : nécessaire à la première version ; `P1` : amélioration après validation du socle.
- Pour le partage de ce travail, utiliser `dev-mascotte`. Pour les prochaines tâches de code,
  créer les branches `feat/…` ou `fix/…` depuis `dev`, conformément à AGENTS.md, puis des PR
  vers `dev`. Coordonner la reprise du plan de `dev-mascotte` avec la personne qui intègre.
- Exécuter `npm run check` avant chaque commit. Ne pas modifier les règles communes pour
  contourner une difficulté d'intégration.

## Vue d'ensemble et dépendances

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

## M0 — Cadrer la contribution

Responsables à affecter : frontend, designer et auteur du Jackpot.

Livrable : [fiche de cadrage M0](docs/mascotte/cadrage.md) et
[étude originale des expressions](docs/mascotte/memo-expressions.svg).

- [x] **M0.1** Choisir le nom, la silhouette et les trois expressions de Mémo ; conserver un dessin original.
- [x] **M0.2** Rédiger les textes d'accueil, de manque de jetons, de bonne réponse et de mauvaise réponse.
- [x] **M0.3** Confirmer les trois contextes retenus : arrivée, solde insuffisant et réponse validée.
- [x] **M0.4** Définir les données d'un événement : type, identifiant unique, machine, partie et résultat utiles.
- [x] **M0.5** Définir comment le Jackpot signale une réponse réellement validée, sans modifier les propriétés contractuelles de `Jeu`.
- [x] **M0.6** Définir les actions exposées : ouvrir le Jackpot, atteindre le secours et atteindre les fiches révélées.
- [ ] **M0.7** Réserver les zones `src/components/`, `src/pages/`, `src/hooks/`, `src/lib/`, styles et Jackpot avec leurs responsables.
- [ ] **M0.8** Identifier les personnes qui rétablissent le parcours HTML et remplacent le catalogue provisoire ; suivre ces dépendances séparément.

Les besoins et les zones sont recensés dans la fiche M0 ; aucun accord de réservation ni
aucun nom de responsable n'est supposé. M0 reste ouvert pour ces deux points de coordination.

**Critère de sortie :** chaque message a une source d'état réelle, chaque bouton une action définie,
et les responsabilités sont connues. Aucune dépendance à un modèle IA pour commencer.

## M1 — Construire une aide manuelle accessible

Responsables à affecter : frontend et designer. Fichiers proposés dans le README mascotte.

- [ ] **M1.1** Créer `public/mascotte/memo.svg`, léger, avec provenance documentée si une ressource externe est utilisée.
- [ ] **M1.2** Créer `Mascotte.jsx` avec un bouton nommé « Aide de Mémo », un texte, une action principale et une fermeture.
- [ ] **M1.3** Séparer le dessin décoratif du contenu : dessin masqué aux lecteurs d'écran, commandes avec noms accessibles.
- [ ] **M1.4** Créer le contexte partagé et `useMascotte()` pour conserver un seul état entre menu et panneau de jeu.
- [ ] **M1.5** Intégrer la première aide dans `MenuPause.jsx`, sur demande explicite du visiteur.
- [ ] **M1.6** Prévoir une surface dans `PanneauMachine.jsx`, à l'intérieur du `<dialog>` natif.
- [ ] **M1.7** Ne rendre qu'une surface interactive à la fois ; ne pas dupliquer les identifiants HTML.
- [ ] **M1.8** Ajouter le style via les variables de `theme.css` : focus visible, contraste d'au moins 4,5:1 et cibles d'au moins 44 px.
- [ ] **M1.9** Permettre l'ouverture et la fermeture par clavier, sans piège de focus et sans fermer le jeu par erreur.
- [ ] **M1.10** Utiliser `usePrefereMoinsDeMouvement()` : visuel statique lorsque cette préférence est active.
- [ ] **M1.11** Garder tous les messages compréhensibles sans son et sans se fier uniquement à une couleur ou une expression.

**Critère de sortie :** dans le menu puis dans le dialogue du Jackpot, ouvrir, lire et fermer
l'aide au clavier. Le jeu reste utilisable lorsque l'aide est fermée.

## M2 — Donner le contrôle et mémoriser les choix

Responsables à affecter : frontend et data.

- [ ] **M2.1** Créer un panneau de réglages dépliable dans la surface active, sans empilement de dialogues.
- [ ] **M2.2** Ajouter « Réduire / Déployer » ; un message automatique ne doit jamais redéployer une mascotte réduite.
- [ ] **M2.3** Ajouter « Faire taire / Réactiver » pour couper toutes les suggestions automatiques.
- [ ] **M2.4** Ajouter le choix de fréquence « À la demande / Discrète / Bavarde » avec une explication courte.
- [ ] **M2.5** Appliquer les valeurs initiales proposées : déployée, suggestions actives, fréquence discrète.
- [ ] **M2.6** Créer `preferencesMascotte.js` en réutilisant `lireJSON()` et `ecrireJSON()`.
- [ ] **M2.7** Enregistrer les trois réglages sous `casino-inventions:mascotte:v1`, sans toucher à la clé de progression.
- [ ] **M2.8** Valider types et valeurs à la lecture ; ignorer les données invalides et revenir aux valeurs initiales.
- [ ] **M2.9** Conserver les changements en mémoire si `localStorage` refuse les accès ; ne pas bloquer l'application.
- [ ] **M2.10** Ajouter « Réinitialiser mes réglages », sans effacer jetons ni découvertes.
- [ ] **M2.11** Maintenir l'accès volontaire à l'aide et aux réglages lorsque Mémo est réduit ou silencieux.
- [ ] **M2.12** À la fermeture des réglages, rendre le focus à leur bouton ; ne pas reprendre automatiquement la souris.

**Critère de sortie :** recharger conserve les réglages. Le silence coupe les suggestions,
mais une demande explicite d'aide fonctionne. Le stockage bloqué ne produit pas d'erreur.

## M3 — Réagir à trois situations et maîtriser la fréquence

Responsables à affecter : frontend et auteur du Jackpot.

### M3-A — Politique commune de messages

- [ ] **M3.1** Séparer le choix du message de son affichage pour pouvoir tester les règles sans la 3D.
- [ ] **M3.2** Appliquer l'ordre des filtres : silence, fréquence à la demande, réduction, contexte autorisé, déduplication et délai minimal.
- [ ] **M3.3** En mode discret, laisser au moins 60 secondes entre deux suggestions ; 20 secondes en mode bavard.
- [ ] **M3.4** Ne pas créer de minuterie qui parle sans événement ; les délais limitent les interventions possibles.
- [ ] **M3.5** Ne pas compter une aide demandée comme une obligation d'attendre avant de recevoir une autre aide demandée.
- [ ] **M3.6** N'afficher qu'un message, sans file accumulée ; ignorer ceux dont le contexte n'est plus valable.
- [ ] **M3.7** En cas de concurrence, privilégier le blocage de solde, puis le résultat, puis l'accueil.
- [ ] **M3.8** Ne pas voler le focus, verrouiller/déverrouiller la souris ou ouvrir un panneau sur une suggestion automatique.
- [ ] **M3.9** Suspendre les interventions pendant les rouleaux, la question et une saisie ; nettoyer les abonnements au démontage.
- [ ] **M3.10** Laisser au visiteur le temps de lire : pas de disparition automatique imposée.

### M3-B — Accueil

- [ ] **M3.11** Déclencher l'accueil à la première présentation du menu de visite, pas à chaque rendu React.
- [ ] **M3.12** Limiter l'accueil à une fois par session et vérifier le comportement sous `StrictMode`.
- [ ] **M3.13** Présenter le rôle de Mémo et proposer de découvrir le Jackpot ; ne pas diriger vers un jeu en construction.

### M3-C — Solde insuffisant

- [ ] **M3.14** Lire le solde via `useProgression()`, sans importer directement le stockage de progression.
- [ ] **M3.15** Déclencher l'aide uniquement si le Jackpot est dans une phase où le secours gratuit est disponible et le solde inférieur à un.
- [ ] **M3.16** Expliquer le bouton de secours existant ; ne pas attribuer de jetons depuis la mascotte.
- [ ] **M3.17** Invalider cette aide si le solde remonte ou si le visiteur quitte la machine.

### M3-D — Réponse au quiz

- [ ] **M3.18** Recevoir un événement de réponse avec identifiant unique ; ne pas déduire une partie des compteurs globaux.
- [ ] **M3.19** Réagir une seule fois même si le jeu enregistre plusieurs inventions pour une réponse.
- [ ] **M3.20** Distinguer bonne et mauvaise réponse, avec un ton encourageant et sans culpabilisation.
- [ ] **M3.21** Utiliser les inventions et le résultat transmis par le jeu, sans inventer de date ou d'explication factuelle.
- [ ] **M3.22** Éviter la répétition du résultat dans deux régions `aria-live` ; coordonner avec l'annonce existante du Jackpot.
- [ ] **M3.23** Vérifier qu'un rechargement, une réouverture ou la synchronisation d'un autre onglet ne simule pas une nouvelle réponse.

**Critère de sortie :** reproduire les trois contextes dans le vrai casino, en espaçant les
événements selon le réglage choisi. Aucun contexte ne dépend d'un bouton de démonstration public.

## M4 — Relier les messages à des actions utiles

Responsables à affecter : frontend et auteur du Jackpot.

- [ ] **M4.1** Relier « Découvrir le Jackpot » à l'ouverture de son panneau existant avec les règles et probabilités.
- [ ] **M4.2** Ne pas miser, lancer les rouleaux ou verrouiller la souris en ouvrant cette aide.
- [ ] **M4.3** Donner au bouton de secours une cible stable, convenue avec l'auteur du jeu.
- [ ] **M4.4** Faire que « Aller aux jetons gratuits » place le focus sur ce bouton ; laisser le visiteur valider le crédit.
- [ ] **M4.5** Après validation du secours, actualiser la suggestion pour ne plus présenter un blocage résolu.
- [ ] **M4.6** Rendre les fiches révélées accessibles au focus programmatique sans ajouter un arrêt Tab inutile.
- [ ] **M4.7** Relier « Relire les inventions » aux fiches de la partie active et préserver leurs liens sources.
- [ ] **M4.8** Vérifier que les fictions portent toujours « Souvenir du futur » lorsque le nouveau catalogue sera intégré.
- [ ] **M4.9** Revalider chaque action au clic : panneau fermé, partie remplacée ou solde modifié doivent annuler une action périmée proprement.
- [ ] **M4.10** Vérifier les raccourcis dans le parcours HTML et sans WebGL avec le responsable frontend.

**Critère de sortie :** partir d'un solde nul, atteindre le vrai secours par l'aide puis
valider une fois : le crédit est de trois jetons. Afficher l'aide seule ne change pas le solde.

## M5 — Fiabiliser et effectuer la recette

Responsable à affecter : reviewer, avec correction par le propriétaire de chaque zone.

### Vérifications fonctionnelles ciblées

- [ ] **M5.1** Tester la lecture des préférences : clé absente, JSON invalide, types incorrects et valeurs inconnues.
- [ ] **M5.2** Tester les filtres : silence, à la demande, réduction, délai, priorité et événement déjà traité.
- [ ] **M5.3** Tester les limites de délai juste avant et à l'instant autorisé, avec une horloge contrôlée.
- [ ] **M5.4** Tester qu'un événement périmé n'est pas réaffiché après un changement de contexte.
- [ ] **M5.5** Tester les réouvertures et démontages : pas d'écouteurs dupliqués ni de nouvelle félicitation.
- [ ] **M5.6** Utiliser quelques tests de logique pure avec les outils existants ou le lanceur Node si adapté ; éviter une nouvelle dépendance lourde.

### Recette dans le navigateur

- [ ] **M5.7** Parcourir accueil, aide, Jackpot, résultat et réglages avec Tab, Maj+Tab, Entrée, Espace et Échap.
- [ ] **M5.8** Vérifier le retour du focus après fermeture et l'absence de déplacement du focus sur une suggestion.
- [ ] **M5.9** Vérifier qu'utiliser Mémo ne déclenche ni marche, ni saut, ni ouverture involontaire d'une machine.
- [ ] **M5.10** Dans le dialogue du jeu, vérifier que les boutons de Mémo sont accessibles et que la surface extérieure n'est pas active.
- [ ] **M5.11** Depuis une visite avec pointeur verrouillé, appuyer sur Échap puis accéder à l'aide ; aucune reprise automatique de la souris.
- [ ] **M5.12** Tester avec un lecteur d'écran : noms de commandes, ordre de lecture, messages utiles et absence d'annonces en double.
- [ ] **M5.13** Tester à 375 px de large et au zoom 200 % : aucun bouton de jeu, fermeture ou réglage masqué.
- [ ] **M5.14** Tester avec mouvement réduit, puis changer cette préférence pendant la visite ; vérifier l'arrêt des animations de Mémo.
- [ ] **M5.15** Tester sans son et vérifier le contraste ainsi que les cibles de 44 px.
- [ ] **M5.16** Modifier les réglages, recharger et vérifier leur conservation ; répéter avec stockage bloqué.
- [ ] **M5.17** Faire plusieurs actions rapprochées pour vérifier le plafond de fréquence ; vérifier aussi « À la demande » et le silence.
- [ ] **M5.18** Vérifier le cas sans WebGL et la navigation HTML une fois le correctif frontend intégré.
- [ ] **M5.19** Vérifier que les informations et actions restent accessibles lorsque Mémo est réduit ou silencieux.
- [ ] **M5.20** Vérifier l'absence d'erreurs console et de requêtes vers un service d'IA ou une nouvelle base de données.

**Critère de sortie :** renseigner la recette du README mascotte avec les résultats réellement
observés. Toute dépendance encore manquante est explicitement signalée avant intégration finale.

## M6 — Préparer la démonstration et livrer

Responsable à affecter : personne chargée de l'intégration.

- [ ] **M6.1** Préparer une visite de démonstration sans anciennes préférences ; garder la visite normale intacte.
- [ ] **M6.2** Préparer un profil de test à zéro jeton avec les outils de développement, sans commande de triche publique.
- [ ] **M6.3** Répéter une démonstration courte : accueil, aide au Jackpot, résultat, secours, réduction, silence et fréquence.
- [ ] **M6.4** Recharger pour montrer que les préférences sont conservées et que Mémo respecte le silence.
- [ ] **M6.5** Montrer l'utilisation clavier et le rendu sans animation ; expliquer les limites encore présentes.
- [ ] **M6.6** Exécuter `npm run check` sur la version finale avant commit ; corriger toute régression introduite.
- [ ] **M6.7** Faire une PR vers `dev` avec résumé des changements, preuves de vérification et dépendances restantes.
- [ ] **M6.8** Attendre une CI verte et vérifier le véritable aperçu Firebase de la PR.
- [ ] **M6.9** Reporter l'URL de l'aperçu et le parcours final dans le README mascotte.
- [ ] **M6.10** Coordonner la fusion dans `dev`, puis la livraison finale `dev` vers `main` avec l'équipe.
- [ ] **M6.11** Vérifier l'application publiée et les modalités de remise du défi sur l'espace officiel de l'équipe.
- [ ] **M6.12** Mettre à jour le statut des documents et cocher uniquement ce qui est livré et vérifié.

**Critère de sortie :** les cinq exigences du défi sont démontrables sur l'aperçu vérifié,
et la personne chargée du rendu connaît l'URL et le scénario à présenter.

## M7 — Bonus, uniquement après le socle

- [ ] **M7.1 — P1** Ajouter des expressions et transitions légères, désactivées en mouvement réduit.
- [ ] **M7.2 — P1** Accompagner une autre machine uniquement lorsqu'elle est réellement jouable.
- [ ] **M7.3 — P1** Ajouter un mode de comparaison volontairement bavard, activé explicitement et immédiatement désactivable.
- [ ] **M7.4 — P1** Vérifier que ce mode conserve silence, réduction et absence d'interruption pendant les questions.
- [ ] **M7.5 — P1** Étudier une recommandation via `src/ia/index.js` si le chantier IA est prêt, avec repli déterministe et sans changer son API.

En cas de retard, supprimer les bonus et limiter les expressions visuelles. Conserver les trois
contextes, l'aide utile, les réglages persistants et l'accessibilité dans la première version.
