# Défi mascotte — cahier des charges et plan incrémental

**Statut : cadrage M0.1 à M0.6 réalisé ; attributions M0.7 et M0.8 à confirmer.
La mascotte n'est pas encore intégrée à l'application.**

Ce document cadre notre contribution au Casino des Inventions. Il complète le
[README du projet](../../README.md), respecte [AGENTS.md](../../AGENTS.md) et distingue
les exigences officielles des choix de réalisation proposés ici.

Le [TODO détaillé](../../TODO.md) transforme ce plan en tâches identifiées, à cocher après
réalisation et vérification. La branche de partage de ce chantier est `dev-mascotte`.

La [fiche de cadrage M0](cadrage.md) fixe le personnage, les textes et les contrats à utiliser
pour les prochains lots. Son [étude des trois expressions](memo-expressions.svg) est un dessin
original de référence ; l'asset de production reste à réaliser en M1.

## 1. Le défi officiel

Source consultée le 3 décembre 2026 :
[CESI Arras — Faire revenir une mascotte d'antan](https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a).

Il faut intégrer un compagnon original à l'application nationale. Le socle comporte cinq axes :

| Exigence officielle, reformulée                                                                         | Preuve à préparer dans notre application                      |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Une identité originale, cohérente avec l'application et le sujet, sans reprendre de personnage protégé. | Notre personnage, son rôle dans le musée et ses textes.       |
| Une réaction à au moins trois contextes réels différents.                                               | Arrivée, manque de jetons, réponse au quiz.                   |
| Une intervention qui aide concrètement.                                                                 | Un raccourci vers une action utile et une explication ciblée. |
| Réduction, silence et fréquence réglable, avec préférences conservées.                                  | Des commandes distinctes et un rechargement de page.          |
| Une utilisation au clavier, sans dépendance au son, avec animations réduites respectées.                | Un parcours de démonstration accessible.                      |

L'IA est facultative pour ce défi. Un mode volontairement insistant, activé par le visiteur,
est un bonus apprécié. La page ne fournit pas de barème chiffré : les priorités ci-dessous
sont nos choix de réalisation.

Le défi CGI déjà décrit dans le dépôt reste un autre chantier. La mascotte peut partager
son univers, sans rendre sa livraison dépendante de l'intégration d'un modèle IA.

## 2. Proposition pour notre musée

**Nom de travail : Mémo, le jeton des souvenirs.**

Mémo est un petit jeton de musée devenu guide, avec une silhouette et un visage dessinés
par l'équipe. Il aide le visiteur à comprendre les machines et à retrouver ses souvenirs.
Il connaît l'état de la visite, mais ne prétend pas disposer d'un modèle IA.

Direction proposée :

- Visuel léger en SVG, intégré à l'interface HTML, avec trois expressions : accueil, réflexion,
  encouragement. Utiliser les variables du thème pour les couleurs et les espacements.
- Ton chaleureux, phrases courtes, aucune moquerie après une erreur.
- Une seule suggestion à la fois, avec au plus une action principale.
- Aucune relance pour pousser à jouer davantage. La mascotte explique et accompagne.
- Aucune information indispensable réservée à sa bulle : règles, résultats et commandes
  restent disponibles dans l'interface normale.

Exemple : « Plus de jetons ? La maison en offre trois pour continuer à découvrir le musée. »
L'action proposée est « Aller aux jetons gratuits », avec validation explicite du visiteur.

## 3. Ce que le dépôt fournit déjà

État relevé sur la branche locale `dev-mascotte-Marie`, issue du même commit que `dev`
(`270ede0`), au moment de rédiger ce document.

| Élément existant                          | Utilisation prévue                                                                |
| ----------------------------------------- | --------------------------------------------------------------------------------- |
| `src/pages/Casino.jsx`                    | Contexte de la visite, machine ouverte, menu et verrouillage de la souris.        |
| `src/components/MenuPause.jsx`            | Accès à l'aide et aux réglages lorsque la visite est en pause.                    |
| `src/components/PanneauMachine.jsx`       | Affichage du compagnon dans le dialogue de jeu actif.                             |
| `src/casino/machines/jackpot/Jeu.jsx`     | Premier jeu à accompagner : question, résultat, secours de trois jetons.          |
| `src/hooks/useProgression.js`             | Lecture du solde et des découvertes par l'API commune.                            |
| `src/lib/stockageLocal.js`                | Lecture/écriture protégées, avec fonctionnement en mémoire si le stockage échoue. |
| `src/hooks/usePrefereMoinsDeMouvement.js` | Préférence système déjà exposée à React.                                          |

La roulette, les cartes et la roue sont encore des jeux provisoires. Ne pas les recommander
comme des parcours terminés. Le premier scénario complet utilisera le Jackpot.

Deux dépendances à signaler aux responsables des zones concernées :

- La vue 2D et la liste HTML ont été retirées de la version actuelle, malgré les exigences
  d'AGENTS.md. Leur rétablissement relève du chantier frontend ; notre aide doit fonctionner
  dans ce parcours et lorsque WebGL échoue.
- Le catalogue contient encore des inventions anciennes. Le rôle `contenu` doit fournir les
  entrées 2006–2046 ; Mémo utilise ces données et signale les fictions, sans inventer de faits.

Ces travaux peuvent avancer séparément. La validation finale de l'intégration doit les vérifier.

## 4. Périmètre de la première version

La première version livrable comprend le personnage, trois réactions contextuelles,
une aide actionnable, les trois commandes de contrôle et leur mémorisation.
Elle doit rester utilisable au clavier et sans animation dès sa première intégration.

### Situations à brancher sur le vrai état de l'application

| Situation              | Déclencheur proposé                                     | Intervention                                                      | Action utile et garde-fou                                                                         |
| ---------------------- | ------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Arrivée dans le casino | Première présentation du menu d'accueil de la session.  | « Je suis Mémo. Pour commencer, je peux t'expliquer le Jackpot. » | « Découvrir le Jackpot » ouvre son panneau de règles, sans miser ni verrouiller la souris.        |
| Solde insuffisant      | Jackpot au repos ou au résultat, avec moins d'un jeton. | Expliquer le secours gratuit déjà disponible.                     | Aller au bouton de secours ; il faut ensuite le valider. Aucun crédit silencieux.                 |
| Réponse au quiz        | Nouvelle réponse réellement validée, juste ou fausse.   | Encouragement ou explication courte issue du résultat du jeu.     | « Relire les inventions » place le focus sur les fiches révélées, sans lancer de nouvelle partie. |

Le message de résultat complète l'annonce existante du jeu, sans la répéter dans une seconde
région `aria-live`. Réussite et erreur sont deux variantes du troisième contexte.

L'arrivée, le solde insuffisant et la réponse constituent donc trois situations différentes,
sans compter deux formulations d'un même événement comme deux contextes.

### Réglages proposés

| Réglage                 | Comportement attendu                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------- |
| Réduire / Déployer      | Replier la bulle en un bouton « Aide de Mémo ». Aucun déploiement automatique tant qu'elle est réduite. |
| Faire taire / Réactiver | Couper toutes les suggestions automatiques. Une demande explicite d'aide reste possible.                |
| Fréquence               | Choisir « À la demande », « Discrète » ou « Bavarde ».                                                  |

Valeur initiale proposée : « Discrète », personnage déployé, suggestions autorisées.
« À la demande » ne produit aucun message spontané. « Discrète » n'autorise qu'une
suggestion toutes les 60 secondes ; « Bavarde », toutes les 20 secondes. Ce sont des
plafonds, pas des minuteurs qui déclenchent des messages sans contexte.

Autres règles proposées :

- Ne jamais annoncer deux fois le même événement ; accueil limité à une fois par session.
- Ne jamais interrompre la question, les rouleaux, une saisie ou une action en cours.
- En cas de conflit, privilégier une aide de blocage à une félicitation ou à l'accueil.
- Ignorer les suggestions devenues obsolètes ; aucune accumulation de messages en attente.
- Une suggestion reste lisible jusqu'à sa fermeture ; aucun délai de lecture imposé.
- Les messages automatiques ne déplacent jamais le focus et n'ouvrent pas de fenêtre.
- Conserver les préférences dans une clé dédiée, proposée : `casino-inventions:mascotte:v1`.
  Valider les valeurs à la lecture et proposer « Réinitialiser mes réglages ».
- Si le stockage est bloqué ou invalide, continuer en mémoire avec les valeurs initiales.
  Aucun compte, appel réseau ni changement de schéma Firestore nécessaire.

## 5. Intégration proposée

Organisation indicative, à réaliser avec les responsables de chaque zone :

```text
src/components/mascotte/
  Mascotte.jsx              Personnage, bulle et actions accessibles
  ReglagesMascotte.jsx      Réduction, silence et fréquence
  ContexteMascotte.jsx      État partagé entre la salle et le dialogue
  messages.js               Textes français et règles de sélection
src/hooks/useMascotte.js    Accès au contexte et signalement des situations
src/lib/preferencesMascotte.js
                            Validation et stockage des préférences
public/mascotte/memo.svg    Dessin original de l'équipe
```

Les chemins sont proposés, pas déjà créés. Le style va dans `src/styles/`, avec les variables
de `theme.css`. Aucune nouvelle dépendance npm n'est prévue.

Le contexte partagé est placé au niveau de la page Casino. Il conserve les préférences,
le dernier événement traité et le message courant. Les composants de jeu lui signalent
des événements identifiés, par exemple `reponse-validee` avec un identifiant de partie,
le résultat et les inventions concernées.

Ne pas déduire une nouvelle réponse des seuls compteurs de progression : une réponse au
Jackpot enregistre plusieurs inventions, et un rechargement ne constitue pas une réussite.
La lecture du solde passe par `useProgression()` ; les mutations de jetons restent dans le jeu.
Conserver le contrat des machines, notamment les propriétés reçues par `Jeu`.

### Deux contraintes d'interface à traiter dès le début

**Dialogue natif :** pendant un `showModal()`, l'interface extérieure est inerte. La bulle
interactive doit donc être rendue dans le dialogue de la machine, et les réglages accessibles
depuis cette surface. Afficher une seule instance interactive à la fois ; partager l'état
avec la surface du menu de pause. Une simple hausse du `z-index` ne résout pas ce problème.

**Souris verrouillée :** proposer l'aide interactive dans le menu après Échap, ou dans le
panneau de jeu. Ne pas reprendre le pointeur ni mettre la visite en pause à cause d'un
message automatique. Vérifier que Tab et Entrée sur Mémo ne déclenchent pas les commandes
de déplacement ou d'interaction de la salle.

Lors d'une ouverture de réglages demandée par le visiteur, placer le focus sur le premier
contrôle puis le rendre au bouton d'origine à la fermeture. Préférer un panneau dépliable
dans la surface active pour éviter d'empiler des dialogues.

### Répartition des modifications

| Zone / rôle         | Contribution à coordonner                                           |
| ------------------- | ------------------------------------------------------------------- |
| `frontend`          | Composants, contexte, intégration dans Casino, menu et panneau.     |
| `designer`          | Dessin original, styles, contraste, mobile et mouvement réduit.     |
| `data`              | Préférences locales en réutilisant le stockage protégé existant.    |
| `machine` — Jackpot | Événements de partie et cible du raccourci vers le secours gratuit. |
| `contenu`           | Textes liés au musée et distinction entre faits et fiction.         |
| `reviewer`          | Parcours clavier et vérification des critères de livraison.         |

Une personne peut assurer plusieurs rôles, en réservant chaque zone avant de l'éditer.
Le rôle `scene3d` n'a pas besoin de créer un modèle 3D pour cette première version.

## 6. Plan incrémental

Les durées sont des estimations de travail, hors attente de revue. Les étapes sont ordonnées
pour obtenir rapidement une petite fonctionnalité utilisable, puis l'enrichir.
Chaque étape conserve la version précédente fonctionnelle et passe `npm run check` avant commit.

### Étape 0 — Fixer le scénario et les interfaces · 20 min

- [ ] Retenir le nom de travail, le dessin et les trois situations du tableau.
- [ ] Réserver les zones avec les personnes qui travaillent déjà dessus.
- [ ] Définir les événements envoyés par le Jackpot et les actions exposées par la page.
- [ ] Identifier le responsable du retour de la navigation HTML sans WebGL.

**Livrable :** un scénario « accueil → Jackpot → aide → réglages » partagé par l'équipe.
**Validation :** chaque réaction a un déclencheur réel et chaque action une cible existante.

### Étape 1 — Livrer une aide manuelle accessible · 45 min

- [ ] Dessiner Mémo et créer son bouton « Aide de Mémo » dans le menu de pause.
- [ ] Afficher une bulle à la demande : explication des commandes et du Jackpot.
- [ ] Prévoir fermeture, focus visible et dessin statique en mouvement réduit.
- [ ] Afficher la même aide dans le panneau du Jackpot, avec une seule surface active.

**Livrable :** une mascotte identifiable qui répond déjà à une demande d'aide.
**Validation :** ouvrir, lire et fermer au clavier dans le menu puis dans le dialogue du jeu.

### Étape 2 — Donner le contrôle et le conserver · 45 min

- [ ] Implémenter les réglages distincts de réduction, silence et fréquence.
- [ ] Sauvegarder et valider les préférences, avec repli en mémoire.
- [ ] Ajouter la réinitialisation et un accès aux réglages depuis l'état réduit.
- [ ] Appliquer les limites de fréquence et l'absence de déploiement automatique en mode réduit.

**Livrable :** l'utilisateur maîtrise le comportement avant l'ajout des réactions automatiques.
**Validation :** recharger conserve les choix ; silence et « À la demande » bloquent les
interventions spontanées ; une aide demandée reste disponible.

### Étape 3 — Brancher trois contextes réels · 75 min

- [ ] Déclencher l'accueil dans le menu, une seule fois par session.
- [ ] Signaler le manque de jetons quand le secours est réellement disponible.
- [ ] Brancher la réponse validée au quiz avec une variante juste et une variante fausse.
- [ ] Dédupliquer les événements et éliminer les messages périmés.
- [ ] Suspendre les suggestions pendant les rouleaux et la question.
- [ ] Éviter les annonces vocales en double avec le jeu.

**Livrable :** Mémo réagit à trois états distincts du casino.
**Validation :** exécuter les trois scénarios dans l'application ; remonter un composant,
recharger ou rouvrir le jeu ne doit pas simuler un nouveau résultat.

### Étape 4 — Rendre l'aide actionnable · 45 min

- [ ] Relier « Découvrir le Jackpot » à son vrai panneau, sans lancer de partie.
- [ ] Relier l'aide de solde au bouton de secours existant, sans attribuer de jetons à sa place.
- [ ] Relier l'aide après réponse aux fiches révélées et à leurs sources.
- [ ] Vérifier que l'action reste cohérente si le solde ou le panneau a changé entre-temps.

**Livrable :** une intervention réduit réellement le nombre d'étapes pour se débloquer.
**Validation :** à zéro jeton, atteindre puis valider le secours au clavier ; le solde augmente
de trois une seule fois. Le simple affichage de l'aide ne modifie rien.

**Jalon :** le périmètre fonctionnel de la première version est complet. Réserver la suite
à la fiabilisation avant d'ajouter un bonus.

### Étape 5 — Vérifier l'intégration et l'accessibilité · 60 min

- [ ] Faire la recette ci-dessous, en particulier le dialogue et la souris verrouillée.
- [ ] Corriger les chevauchements à 375 px et au zoom 200 %.
- [ ] Vérifier le parcours HTML et le cas sans WebGL avec le responsable frontend.
- [ ] Tester le stockage bloqué, les préférences invalides et le changement de mouvement réduit.
- [ ] Vérifier le plafond de fréquence et le silence pendant une vraie partie.
- [ ] Ajouter quelques tests ciblés pour le filtrage des événements et la validation des
      préférences, avec une horloge contrôlée si nécessaire ; éviter une nouvelle dépendance lourde.

**Livrable :** une version stable avec une recette renseignée.
**Validation :** les cinq axes du défi sont démontrables et les règles locales sont respectées.

### Étape 6 — Préparer la démonstration et la livraison · 30 min

- [ ] Renseigner les cases de recette uniquement après vérification réelle.
- [ ] Ajouter au document l'URL de l'aperçu et le parcours de démonstration final.
- [ ] Lancer `npm run check`, ouvrir la PR vers `dev`, attendre la CI verte et tester l'aperçu.
- [ ] Faire intégrer le travail dans `dev` avant la fusion finale vers `main` prévue par l'équipe.

**Livrable :** une fonctionnalité revue et une démonstration reproductible en environ deux minutes.
**Validation :** partir d'une visite neuve, montrer les contextes, couper les suggestions,
recharger et constater que le réglage est conservé.

**Budget indicatif total : 5 h 20, puis marge pour les corrections et l'intégration.**
En cas de retard, réduire le nombre d'expressions et les animations. Garder les contrôles,
les trois contextes, l'aide utile et l'accessibilité dans le périmètre obligatoire.

## 7. Recette de livraison

Toutes les cases sont initialement non validées.

| Vérification                | Manipulation et résultat attendu                                                                       | Validé |
| --------------------------- | ------------------------------------------------------------------------------------------------------ | ------ |
| Identité                    | Mémo apparaît dans le casino, avec son visuel original et un rôle expliqué.                            | [ ]    |
| Accueil                     | Nouvelle visite : une proposition de découverte apparaît selon les réglages.                           | [ ]    |
| Blocage                     | Solde nul dans le Jackpot : l'aide mène au vrai secours gratuit.                                       | [ ]    |
| Résultat                    | Une réponse validée déclenche une réaction adaptée, sans double annonce.                               | [ ]    |
| Réduction                   | Replier la bulle ; un événement ne la redéploie pas ; l'aide reste accessible.                         | [ ]    |
| Silence                     | Couper les suggestions, jouer puis recharger : aucune intervention automatique.                        | [ ]    |
| Fréquence                   | « À la demande » reste silencieux ; plusieurs événements rapprochés respectent le plafond choisi.      | [ ]    |
| Persistance                 | Les trois réglages sont conservés après rechargement ; la réinitialisation fonctionne.                 | [ ]    |
| Clavier                     | Tab, Entrée, Espace et Échap permettent d'utiliser l'aide sans déclencher le jeu en arrière-plan.      | [ ]    |
| Focus                       | Une suggestion ne vole pas le focus ; fermer les réglages le rend à leur bouton.                       | [ ]    |
| Lecteur d'écran             | Les contrôles sont nommés, les annonces brèves et les expressions ne portent aucune information seule. | [ ]    |
| Sans son / mouvement réduit | Toutes les informations restent disponibles ; aucune animation de Mémo en mouvement réduit.            | [ ]    |
| Mobile / zoom               | À 375 px et au zoom 200 %, Mémo ne masque ni réponse ni fermeture ; cibles d'au moins 44 px.           | [ ]    |
| Sans WebGL                  | Aide et accès HTML aux jeux restent disponibles, avec le correctif frontend intégré.                   | [ ]    |
| Stockage indisponible       | L'application fonctionne ; les réglages tiennent en mémoire pendant la visite.                         | [ ]    |
| Qualité                     | `npm run check` passe, pas d'erreur console dans les parcours testés, aperçu vérifié.                  | [ ]    |

Préparer les états de démonstration avec un profil navigateur de test ou les outils de
développement. Ne pas ajouter de commande de triche visible dans l'interface publique.

## 8. Bonus après validation du socle

Par ordre proposé :

1. Expressions supplémentaires et petites transitions désactivées en mouvement réduit.
2. Conseils spécifiques aux autres machines, lorsqu'elles sont réellement jouables.
3. Mode bavard caricatural de comparaison, explicitement activé, facilement désactivable,
   toujours soumis au silence et aux protections de lecture.
4. Réutilisation éventuelle de `src/ia/index.js` pour une recommandation expliquée, si le
   chantier IA est prêt. Conserver les messages déterministes en repli.

L'inactivité, la voix et un personnage 3D ne font pas partie de la première version proposée.
Le temps restant sert d'abord à tester la fonctionnalité intégrée au musée.
