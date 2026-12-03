# M0 — Cadrage de Mémo

Ce document conserve le cadrage initial du [TODO](../../TODO.md).
La réalisation demandée ensuite en autonomie est décrite dans le [README actuel](README.md).
Les API effectives sont celles du contrôleur et du hook livrés ; la proposition initiale
de champ `visiteId` n'est pas nécessaire : les ouvertures et parties utilisent des UUID,
et l'accueil est mémorisé par un indicateur de session d'onglet.
Il fixe les choix de départ pour M1 à M4, à partir du code `270ede0` et du plan `6f34af0`.
Le contrat est désormais implémenté via `useMascotte()`, qui expose `contexte`, `preferences`,
`message` et `controleur`. Les méthodes de signalement et d'action appartiennent au contrôleur.

## 1. Identité retenue — M0.1

**Nom : Mémo. Rôle : le jeton-guide du Casino des Inventions.**

Un ancien jeton du musée s'est mis à collectionner les souvenirs de ses visiteurs.
Il aide à comprendre les machines et à relire leurs découvertes, sans encourager à rejouer.
Il parle à la première personne et tutoie le visiteur, comme le reste de l'application.

Silhouette retenue : disque à double bord, trois petites encoches rectangulaires, deux yeux,
une bouche et un petit signet sur le bord supérieur droit. Le signet évoque un marque-page
de musée ; aucune valeur monétaire, couronne, trèfle ou personnage existant n'est repris.
Le visage reste lisible à petite taille, sans mains ni détails fins.

![Étude originale de Mémo : accueil, réflexion et encouragement](memo-expressions.svg)

Cette étude SVG est dessinée pour ce dépôt avec des formes géométriques simples.
Elle sert de référence, pas d'asset livré dans l'application. Aucun élément graphique externe.

| Expression    | Forme du visage                                  | Utilisation                              |
| ------------- | ------------------------------------------------ | ---------------------------------------- |
| Accueil       | Yeux ronds et sourire ouvert.                    | Présentation et aide manuelle.           |
| Réflexion     | Un sourcil relevé et une petite bouche arrondie. | Blocage ou explication après une erreur. |
| Encouragement | Yeux en arcs et sourire large.                   | Réponse correcte et découverte.          |

La variante « erreur » reste bienveillante : pas de visage fâché ou moqueur.
Le texte porte toujours le sens, même si le dessin est masqué ou les animations désactivées.

Pour l'asset de M1, utiliser `--casino-or` pour le bord, `--casino-creme` pour le disque
et `--casino-fond` pour les traits ; les textes et contrôles utilisent les variables
`--color-*` adaptées au thème. Le dessin de référence utilise uniquement `currentColor`.
Contraste et taille des commandes seront vérifiés sur le rendu réel.

## 2. Textes retenus — M0.2

Ces textes sont les valeurs de départ à placer dans `messages.js` en M1/M3.
Les libellés de fermeture et de réglages restent identiques dans toutes les surfaces.

| Identifiant         | Texte                                                                                                                                 | Expression    | Action principale             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ----------------------------- |
| `accueil`           | « Je suis Mémo, le guide des souvenirs. Je peux t'aider à découvrir le Jackpot. »                                                     | Accueil       | « Découvrir le Jackpot »      |
| `aide-jackpot`      | « Tire le levier pour révéler trois inventions, puis choisis la plus ancienne. Les règles et les probabilités sont dans ce panneau. » | Accueil       | Aucune action automatique.    |
| `solde-insuffisant` | « Plus de jetons ? Le Jackpot propose trois jetons gratuits pour poursuivre tes découvertes. »                                        | Réflexion     | « Aller aux jetons gratuits » |
| `reponse-reussie`   | « Bien joué ! Tu peux relire les inventions et comparer leurs dates. »                                                                | Encouragement | « Relire les inventions »     |
| `reponse-ratee`     | « La réponse est révélée dans les fiches. Comparons leurs dates pour comprendre. »                                                    | Réflexion     | « Relire les inventions »     |
| `souvenir-futur`    | « Cette invention est un “Souvenir du futur” : elle est imaginée. »                                                                   | Réflexion     | Aucune action supplémentaire. |

Le message `souvenir-futur` est un complément affiché lors d'une demande de lecture d'une
fiche avec `fiction: true`. Il ne compte pas comme un quatrième contexte de la première version.
Il n'est jamais ajouté aux inventions réelles.

Commandes communes : « Aide de Mémo », « Fermer le conseil », « Réduire Mémo »,
« Déployer Mémo », « Réglages de Mémo », « Faire taire Mémo », « Réactiver les suggestions »
et « Réinitialiser mes réglages ».

Les modes sont « À la demande », « Discrète » et « Bavarde ». Les confirmations sont
« Suggestions automatiques désactivées. L'aide reste disponible à ta demande. » et
« Réglages de Mémo réinitialisés. » Ces confirmations répondent à une action du visiteur.

Les dates et noms ne sont pas réécrits dans ces phrases : les fiches restent la référence.
Si une explication plus précise est ajoutée, elle doit provenir de `getInvention()` et
utiliser `formaterAnnee(annee, environ)`. Ne pas fabriquer de date ni de source.

## 3. Trois contextes précisément délimités — M0.3

| Contexte          | Source dans le code                              | Condition d'éligibilité                                                                                | Fin de validité                                       |
| ----------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Arrivée           | Menu initial de `src/pages/Casino.jsx`.          | Menu d'accueil visible, aucun jeu ouvert, accueil pas encore présenté pendant cette visite.            | Fermeture du menu ou ouverture d'une machine.         |
| Solde insuffisant | Solde de `useProgression()` et phase du Jackpot. | Jackpot ouvert, phase `pret` ou `resultat`, solde inférieur à un et vrai bouton de secours disponible. | Solde suffisant, nouvelle partie ou fermeture du jeu. |
| Réponse validée   | Traitement d'une réponse dans `jackpot/Jeu.jsx`. | Une réponse est acceptée pendant la phase `question`, puis le jeu arrive en phase `resultat`.          | Nouvelle partie ou fermeture du jeu.                  |

Une réussite et une erreur sont deux variantes du même contexte. Une mise à jour des
compteurs globaux, un remontage et un événement `storage` ne constituent pas une réponse.

Pour ce contrat, une visite correspond à la session de l'onglet, y compris ses rechargements.
Un indicateur d'accueil peut être conservé dans `sessionStorage` sous
`casino-inventions:mascotte:session:v1`, avec repli en mémoire si l'accès est refusé.
Le marquer lors de la présentation effective, pas lorsqu'une suggestion est filtrée.
Les préférences de longue durée restent dans la clé `localStorage` distincte prévue en M2.

Une suggestion éligible reste soumise au silence, à la réduction et à la fréquence du README.
Ne pas sortir automatiquement une suggestion supprimée quand le délai devient disponible.
L'aide manuelle donne immédiatement l'explication correspondant à l'état courant.

## 4. Contrat des événements — M0.4

Un événement transporte des faits, pas un texte libre ni un callback. Le contrôleur de Mémo
choisit le message et l'action depuis ses identifiants connus.

Exemple de structure pour une réponse, avec des identifiants illustratifs :

```js
const evenement = {
  id: 'reponse:visite-1:ouverture-2:partie-3',
  type: 'reponse-validee',
  visiteId: 'visite-1',
  ouvertureId: 'ouverture-2',
  machineId: 'jackpot',
  partieId: 'partie-3',
  phase: 'resultat',
  resultat: 'reussi',
  inventionsIds: ['id-a', 'id-b', 'id-c'],
  choixId: 'id-a',
  bonneReponseId: 'id-a',
}
```

Ces identifiants ne sont pas des entrées à ajouter au catalogue.

| Champ                       | Règle                                                                                                |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `id`                        | Identifiant stable de l'occurrence ; un doublon est ignoré.                                          |
| `type`                      | `arrivee-casino`, `solde-insuffisant` ou `reponse-validee`.                                          |
| `visiteId`                  | Stable pour la visite ; indépendant des préférences et de la progression.                            |
| `ouvertureId`               | Identifiant d'ouverture du panneau de jeu ; `null` pour l'arrivée.                                   |
| `machineId`                 | `jackpot` pour les événements du jeu ; `null` pour l'arrivée.                                        |
| `partieId`                  | Identifiant créé lors d'un lancer accepté ; `null` hors événement de réponse.                        |
| `phase`                     | `accueil` pour l'arrivée, `pret` ou `resultat` pour le manque de jetons, `resultat` pour la réponse. |
| `resultat`                  | `reussi` ou `rate` pour une réponse ; `null` sinon.                                                  |
| `inventionsIds`             | Les trois identifiants du tirage pour une réponse ; tableau vide sinon.                              |
| `choixId`, `bonneReponseId` | Identifiants du tirage pour une réponse ; `null` sinon.                                              |

Identités des occurrences :

- Arrivée : `arrivee:<visiteId>`.
- Solde insuffisant : `secours:<visiteId>:<ouvertureId>:<episode>` ; un épisode commence
  lorsque les conditions deviennent vraies, pas à chaque rendu. Si le solde remonte puis
  retombe, un nouvel épisode est possible.
- Réponse : `reponse:<visiteId>:<ouvertureId>:<partieId>`.

Les identifiants de partie et d'ouverture sont créés dans les actions qui les démarrent.
Ils ne sont pas recalculés pendant le rendu ou pendant la lecture de la progression.
Utiliser un identifiant local unique, sans nouvelle dépendance.

Le contrôleur valide les types et la cohérence du contenu, ignore les occurrences déjà
traitées et vérifie que le panneau et la partie correspondent encore à son état courant.
Les données d'événement restent en mémoire ; elles ne sont pas envoyées sur un réseau.
Le délai de fréquence est mesuré par le contrôleur à réception, pas par une date fournie par le jeu.

Le futur `useMascotte()` fournit au jeu `visiteId`, `ouvertureId`, `signalerEvenement()`
et `publierEtatJeu({ ouvertureId, partieId, phase, secoursDisponible })`. Ce dernier appel
met à jour le contexte courant sans créer de conseil : une phase n'est pas un événement.
Le jeu publie son état après chaque transition ; dans l'effet qui publie un résultat, il
publie d'abord la nouvelle phase, puis l'événement préparé. Le contrôleur conserve cet état
courant de façon synchrone pour vérifier l'événement reçu juste après.
La fermeture du panneau invalide l'ouverture et ses actions ; une publication tardive
provenant d'une ancienne ouverture est ignorée.

## 5. Comment le Jackpot publiera une réponse — M0.5

Point d'intégration retenu : `repondre(id)` dans `src/casino/machines/jackpot/Jeu.jsx`,
via le futur `useMascotte()`. Le composant conserve ses propriétés `{ fermer }` et
le contrat commun des machines ; aucune propriété `onReponse` n'est ajoutée à `Jeu`.

Séquence à implémenter au lot M3 :

1. Quand `lancer()` accepte la dépense, créer l'identifiant de partie et remettre la garde
   de réponse à zéro. Un lancer refusé ne crée aucun événement de réponse.
2. Dans `repondre(id)`, vérifier que la phase est `question`, que l'identifiant appartient
   au tirage et qu'aucune réponse n'a déjà été acceptée. Une garde immédiate par référence
   évite le double clic avant le rendu suivant.
3. Calculer le résultat à partir du tirage existant. Si des dates sont égales, utiliser le
   même critère que le jeu : toute invention dont l'année est minimale est correcte.
4. Appliquer les gains et enregistrements existants une seule fois. Préparer l'événement
   dans une référence en mémoire, puis passer à la phase `resultat`.
5. Après le rendu de cette phase, consommer la référence et appeler
   `signalerEvenement(evenement)` depuis le hook. Cette émission différée évite que le
   contrôleur rejette la réponse parce que l'écran est encore en phase `question`.
6. Le contrôleur vérifie une seconde fois l'identifiant et le contexte. Un effet rejoué sous
   `StrictMode` ne doit ni répéter un gain ni produire une nouvelle intervention.

Une bonne réponse transmet comme `bonneReponseId` le choix accepté, même en cas d'égalité.
Une erreur transmet l'identifiant de l'une des inventions d'année minimale, selon l'ordre
du tirage. Le contrôleur ne recalcule pas les gains et n'appelle jamais `enregistrer()`.

Le message du jeu reste responsable de l'annonce du résultat via son `role="status"`.
Le complément visuel de Mémo n'ajoute pas une seconde annonce automatique identique.
Une aide explicitement demandée reste lisible et accessible dans le dialogue.

## 6. Contrat des actions — M0.6

Le futur contexte expose `signalerEvenement(evenement)` et un registre d'actions
`enregistrerAction(id, executer)` dont la valeur de retour désinscrit le callback.
L'enregistrement accompagne le montage de son propriétaire ; le nettoyage supprime
uniquement sa propre inscription, sans écraser un propriétaire plus récent.

Les événements utilisent les faits du tableau précédent. La bulle utilise les identifiants
d'action de ce tableau ; elle ne cherche pas des boutons par leur texte ou avec un sélecteur global.

| Action              | Propriétaire de l'action | Cible et comportement retenus                                                                                                                                                  | Garde à vérifier au clic                                                                      |
| ------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `ouvrir-jackpot`    | Page `Casino.jsx`.       | Utiliser l'ouverture existante `choisir('jackpot')`, puis laisser le dialogue gérer le focus sur son titre. Aucun lancer, aucune dépense, aucun appel à `entrerDansLaSalle()`. | Machine enregistrée et aucun autre jeu ouvert.                                                |
| `atteindre-secours` | `jackpot/Jeu.jsx`.       | Faire `.focus()` sur une référence dédiée au bouton « Recevoir 3 jetons gratuits ». Ne jamais appeler `.click()` ou `gagnerJetons()`.                                          | Même ouverture, phase `pret` ou `resultat`, solde inférieur à un, bouton monté et disponible. |
| `relire-inventions` | `jackpot/Jeu.jsx`.       | Faire `.focus()` sur la liste des fiches de la partie, munie de `tabIndex={-1}`. Conserver les liens sources.                                                                  | Même ouverture, même partie et phase `resultat`.                                              |

Le titre du panneau peut recevoir `tabIndex={-1}` pour l'ouverture demandée depuis Mémo.
Une référence séparée doit cibler le secours : la référence actuelle `levier` sert aussi au
bouton de lancer et ne suffit pas à garantir la bonne action.

Les callbacks retournent `true` si la cible a été atteinte et `false` si le contexte a changé.
En cas d'échec, fermer le conseil périmé, préserver le focus et proposer une nouvelle aide
sur demande ; ne jamais cliquer sur un élément de remplacement.

Seul un geste explicite sur un bouton d'aide peut déplacer le focus. Une suggestion passive
ne déclenche jamais une action. Les callbacks du jeu sont retirés à sa fermeture.

## 7. Scénario de référence et revue de M0

| Étape      | Action du visiteur                                                     | Résultat à obtenir lors de l'implémentation                                                                          |
| ---------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Accueil    | Ouvrir la visite.                                                      | Mémo présente son rôle dans le menu, si les préférences l'autorisent.                                                |
| Découverte | Activer « Découvrir le Jackpot ».                                      | Le dialogue s'ouvre, règles et probabilités accessibles, aucune mise engagée.                                        |
| Partie     | Lancer puis répondre.                                                  | Une seule réponse acceptée ; le résultat est annoncé par le jeu ; un conseil adapté est possible selon la fréquence. |
| Lecture    | Demander l'aide puis activer « Relire les inventions ».                | Le focus rejoint les fiches de la partie courante.                                                                   |
| Blocage    | Dans un profil de test, arriver à un solde nul au repos.               | Le conseil ou l'aide manuelle propose le vrai secours gratuit.                                                       |
| Secours    | Activer « Aller aux jetons gratuits », puis valider le bouton atteint. | Le premier geste ne crédite rien ; le second applique le secours existant une fois.                                  |
| Contrôle   | Réduire ou faire taire Mémo, puis ouvrir ses réglages.                 | Les choix sont conservés ; la demande d'aide reste possible.                                                         |

Le plafond de fréquence peut filtrer certains conseils de ce parcours : les montrer par
des visites espacées ou demander l'aide manuellement. Aucun contournement public à ajouter.
Cette revue vérifie le contrat contre le code existant ; elle n'est pas un test de la future interface.

## 8. Zones et dépendances prises en charge — M0.7 et M0.8

La demande suivante de réalisation autonome couvre l'ensemble du TODO. Ce chantier prend
en charge les composants Mémo, les adaptations du menu et du dialogue, les hooks et le
stockage local, les styles et le dessin, les événements du Jackpot et la visite de la Roue.
Aucun travail n'est attribué à une autre personne et aucun message n'est envoyé à l'équipe.

Les deux dépendances ont été réalisées dans cette contribution :

| Dépendance      | Réalisation                                                 | Vérification                                                 |
| --------------- | ----------------------------------------------------------- | ------------------------------------------------------------ |
| D1 — Accès HTML | Machines et aide accessibles dans le menu, même sans WebGL. | Scénario navigateur avec refus de WebGL et du stockage.      |
| D2 — Catalogue  | Cinq faits sourcés et huit fictions, de 2006 à 2046.        | Contrôle du schéma et des liens et mentions dans les fiches. |

Le socle 3D récent a été intégré depuis `dev` avant ces modifications. La contribution
est isolée sur `feat/mascotte-contextuelle`, destinée à la branche du défi `dev-mascotte`.
Les résultats de recette et les étapes de remise sont suivis dans [recette.md](recette.md).
