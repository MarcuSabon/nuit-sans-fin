# Recette de Mémo

## Exécution locale

Recette réalisée le 3 décembre 2026, sur les branches de contribution et d'intégration, dans Edge
avec rendu WebGL logiciel. Les profils navigateur sont isolés : aucun jeton ni réglage
du profil habituel du visiteur n'est modifié.

- `npm run check` : règles communes, lint, format, 12 tests Node (logique et terminal HTTP) et compilation.
- `npm run test:navigateur` : 14 scénarios couvrant le menu, les jeux, les réglages, la salle 3D,
  le parcours intégralement au clavier, la Navette et la bascule de langue.
- Audit axe WCAG A/AA et 2.1 AA sur le menu, le dialogue et les réglages, en clair et sombre :
  aucune violation détectée dans ces états.
- Contrôle visuel des captures à 375 px et au zoom CSS 200 %, ainsi que du rendu du Palais.
- Aucun `console.error`, aucune exception de page et aucune requête HTTP extérieure inattendue
  pendant les scénarios locaux. Un avertissement de dépréciation `THREE.Clock`, provenant
  de la pile 3D existante, est présent pendant la visite.

L'audit automatique et les interactions par rôles accessibles ne remplacent pas une écoute
réelle avec NVDA ou VoiceOver. Cette dernière vérification reste explicitement à effectuer.
Le zoom CSS 200 % reproduit le changement de mise en page testé ; un essai du zoom natif
du navigateur reste utile lors de la revue humaine.

## Scénarios vérifiés

| Vérification        | Preuve obtenue                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Identité            | SVG original à trois expressions, provenance fournie dans `public/mascotte/CREDITS.md`.                          |
| Accueil réel        | Le conseil apparaît à l'arrivée, l'action ouvre le vrai Jackpot sans mise.                                       |
| Blocage réel        | Solde nul préparé dans un profil de test ; conseil automatique sans vol de focus.                                |
| Secours actionnable | Le raccourci conserve le solde à zéro ; seule la validation du vrai bouton crédite trois jetons.                 |
| Résultat réel       | Bonne et mauvaise réponse, gain de deux jetons uniquement si juste, un enregistrement par invention.             |
| Déduplication       | Événements répétés, phases actives, anciennes ouvertures et anciennes parties refusés.                           |
| Fréquence           | Horloge contrôlée aux bornes de 20 et 60 secondes ; aucun conseil différé mis en attente.                        |
| Contrôle            | Réduction, silence, mode à la demande, mémorisation après rechargement et réinitialisation sans perte de jetons. |
| Clippy volontaire   | Activation, aide avec ton différent, désactivation et retour aux réglages initiaux.                              |
| Clavier et focus    | Ouverture par Entrée, retour du focus, Échap dans la bulle puis le jeu, focus sur les fiches et le secours.      |
| Dialogue natif      | Une seule surface Mémo, rendue dans le dialogue actif.                                                           |
| Immersion           | Chargement différé de la 3D, verrouillage réel du pointeur, Échap, aide et retour depuis le Jackpot.             |
| Mobile / zoom       | Boutons et sélecteurs dans les limites du dialogue, hauteur d'au moins 44 px à 375 px et au zoom CSS 200 %.      |
| Mouvement réduit    | SVG sans transition, changement de préférence pris en compte pendant la visite.                                  |
| Sans WebGL          | Menu et jeux accessibles après refus des contextes WebGL.                                                        |
| Sans stockage       | Lecture et écriture bloquées ; les réglages restent actifs en mémoire et l'aide fonctionne.                      |
| Roue                | Trois souvenirs distincts, probabilités normalisées, au moins une invention du thème et aucune dépense.          |
| Fictions / sources  | Fictions explicitement marquées sans lien source ; faits réels reliés à leur source primaire.                    |

## Itérations et corrections

1. **Socle et M0** : reprise du Palais récent depuis `dev`, vérification complète du socle.
2. **Aide et réglages** : tests de préférences, filtres et raccourcis ; premiers parcours navigateur.
3. **Réactions du Jackpot** : le test du secours a trouvé un conseil affiché avant le chargement
   du jeu. Correction : rendre Mémo dans la même frontière de chargement que la machine.
   Rejouer le test confirme le focus et le crédit unique.
4. **Roue et contenu** : catalogue remplacé et testé, probabilités normalisées, fiches communes.
5. **Recette 3D** : Échap automatisé ne libérait pas toujours le pointeur. Le gestionnaire
   demande explicitement la sortie du verrouillage et ouvre le menu, de façon idempotente.
6. **Retour au musée** : correction de l'ordre des événements de fermeture du dialogue pour
   reprendre la visite après un retour volontaire, tout en gardant Échap comme retour au menu.
   Le menu rend ensuite le focus à la machine choisie, même si le bouton d'origine a été démonté.
7. **Durcissement** : focus et frontières de lecture, annulation des conseils périmés,
   mouvement réduit en cours d'animation, cibles tactiles et vérification de l'absence de requêtes externes.
8. **Clavier rapide** : l'ouverture de l'aide utilise un effet de mise en page, avant affichage,
   plutôt qu'un déplacement de focus différé à l'image suivante. Le parcours utilise uniquement
   Tab, Maj+Tab, Entrée, Espace, les flèches et Échap, sans clic ni appel de focus depuis le test.
9. **Intégration de dev** : fusion du socle `3b4297b`, conservation des modèles Kenney, personnages,
   traductions et fonctions de traversée. Les fermetures explicites de jeu sont synchronisées ;
   une ancienne demande de verrouillage ne peut plus refermer un menu ouvert avec Échap.
10. **Contraste pendant le changement de thème** : le texte et son fond basculent ensemble ;
    la transition des bordures est conservée. L'interpolation précédente pouvait produire un
    texte gris sur fond gris. L'audit attend aussi que le vrai menu soit affiché.
11. **Musée et terminal de dev** : fusion du socle `3df9913`, conservation des nouvelles routes,
    du serveur terminal et des identifiants du catalogue. Le suivi TODO rassemble les deux défis
    sans modifier leurs responsables. Les fictions sont explicitement signalées aussi dans
    le musée et les écrans du terminal. Les tests HTTP utilisent le catalogue actuel et la
    véritable catégorie tirée, plutôt qu'une invention ancienne ou un numéro de choix figé.

## Livraison

PR de contribution fusionnée : [#27 vers dev-mascotte](https://github.com/MarcuSabon/nuit-sans-fin/pull/27).
Reprise du dernier socle `dev` : [#33](https://github.com/MarcuSabon/nuit-sans-fin/pull/33).
Intégration d'équipe préparée : [#32 vers dev](https://github.com/MarcuSabon/nuit-sans-fin/pull/32).

Aperçu Firebase : [ouvrir le musée avec Mémo](https://nuit-sans-fin--pr33-fix-integration-masc-p818bzib.web.app).
Les 14 scénarios ont été rejoués avec succès sur cet aperçu pour la version `47a4eb0`,
après intégration du terminal et du musée de `dev` (`3df9913`). Les 12 tests Node et les
14 scénarios Edge locaux passent également. La contribution précédente avait déjà été
recettée sur l'aperçu de la PR #27, à la version `f20eebe`.
La CI contrôle également les tests de logique et les scénarios Chromium à chaque mise à jour.

Pour rejouer la recette contre cet hébergement depuis PowerShell :

```powershell
$env:URL_RECETTE = 'https://nuit-sans-fin--pr33-fix-integration-masc-p818bzib.web.app'
npm run test:navigateur
Remove-Item Env:URL_RECETTE
```

Les deux dépendances de test n'entrent pas dans les bundles de l'application. Le contrôle
local final est sans avertissement de lint ; la pile 3D garde son avertissement de dépréciation.

La fusion finale de `dev` vers `main` et la remise officielle du défi restent coordonnées
par l'équipe pour le rendu. Aucune soumission à l'espace officiel n'est présumée réalisée.
