# Mémo — le jeton des souvenirs

Mémo accompagne le visiteur du Casino des Inventions dans le menu, le Jackpot et la Roue.
Il explique une action au bon moment, propose un raccourci utile et respecte les réglages
du visiteur. Son dessin et ses trois expressions sont originaux.

Défi : [CESI Arras — Faire revenir une mascotte d'antan](https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a).
Le compagnon répond aux cinq axes du socle : identité intégrée, trois contextes réels,
aide concrète, contrôle persistant et accessibilité. L'IA est facultative pour ce défi.

Suivi : [TODO détaillé](../../TODO.md), [cadrage initial](cadrage.md),
[recette et limites de vérification](recette.md), [sources du catalogue](sources.md).

Aperçu intégrant le musée et le terminal de `dev` :
[essayer Mémo dans le casino](https://nuit-sans-fin--pr33-fix-integration-masc-p818bzib.web.app).

## Fonctionnalités livrées

| Situation réelle                  | Réaction de Mémo                                      | Action proposée                                                              |
| --------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------- |
| Arrivée dans le menu              | Présentation du guide, une fois par session d'onglet. | Ouvrir les règles du Jackpot sans miser.                                     |
| Solde insuffisant dans le Jackpot | Explication du secours gratuit existant.              | Placer le focus sur le bouton de trois jetons ; le visiteur doit le valider. |
| Réponse validée au quiz           | Encouragement ou invitation à comprendre l'erreur.    | Relire les fiches de la partie, sans relancer de jeu.                        |

La demande manuelle « Aide de Mémo » fonctionne aussi pendant une question, en mode
silencieux et lorsque le compagnon est réduit. Les résultats restent annoncés par le jeu,
sans seconde annonce automatique de la même réponse par Mémo.

Les contrôles sont indépendants et conservés dans le navigateur :

- **Réduire** replie le conseil et compacte le personnage ; aucun événement ne le redéploie.
- **Faire taire** désactive les suggestions automatiques ; l'aide demandée reste disponible.
- **Fréquence** : à la demande, discrète (au plus une suggestion par minute) ou bavarde
  (au plus une toutes les 20 secondes).
- **Mode Clippy** : ton volontairement insistant, activé explicitement. Les protections,
  la fréquence et le silence continuent de s'appliquer.
- **Réinitialiser** rétablit uniquement les réglages du guide, sans effacer la progression.

Aucune relance à intervalle fixe, aucun déplacement du focus pour une suggestion passive,
aucune intervention automatique pendant les rouleaux ou une question. Les messages n'ont
pas de durée de lecture imposée. Si le stockage est bloqué, les réglages restent en mémoire.

## Intégration dans le casino

Le menu propose un accès HTML déterministe aux machines et à Mémo. Il reste utilisable
lorsque WebGL échoue ; la visite du Palais est conservée et la 3D n'est chargée qu'à l'entrée.
Dans la salle, Échap libère la souris et ouvre le menu. Le bouton « Menu et aide » offre
également un accès explicite.

Pendant une partie, Mémo est rendu dans le `<dialog>` natif, avec une seule surface
interactive. Il devient disponible avec le jeu chargé, ce qui évite de conseiller une
action avant que la machine soit prête. Les réglages s'ouvrent dans un panneau dépliable.
Échap ferme d'abord ce panneau ou le conseil lorsqu'ils ont le focus, puis le dialogue.

La Roue est désormais jouable : chaque tour gratuit révèle trois souvenirs, ancrés dans
un thème et complétés par d'autres catégories si nécessaire. Les probabilités de chaque
thème sont affichées sous forme de fraction et de pourcentage avant le tirage.
Elle ne dépense ni n'attribue de jetons. Mémo lui fournit une aide spécifique.

Après intégration du musée et du terminal de `dev`, le catalogue comporte sept fiches réelles
et neuf fictions, de 2006 à 2046. Les identifiants apportés par les deux défis sont conservés ;
plusieurs fiches peuvent partager une année et les quiz acceptent les ex æquo.
Les faits renvoient à une source primaire et les fictions affichent toujours
« Souvenir du futur — fiction », sans faux lien source. Les anciennes découvertes ne
gonflent pas le compteur du nouveau catalogue.

## Architecture

| Fichier ou dossier                    | Responsabilité                                                    |
| ------------------------------------- | ----------------------------------------------------------------- |
| `src/components/mascotte/`            | Dessin, bulle, textes, contexte React et réglages.                |
| `src/hooks/useMascotte.js`            | Accès au contrôleur depuis les surfaces et les jeux.              |
| `src/lib/controleurMascotte.js`       | Contexte, déduplication, délais, priorités et registre d'actions. |
| `src/lib/preferencesMascotte.js`      | Validation des préférences et accès protégé au stockage.          |
| `src/components/PanneauMachine.jsx`   | Surface à l'intérieur du dialogue et gestion du retour.           |
| `src/casino/machines/jackpot/Jeu.jsx` | Émission d'une réponse unique et cibles de focus.                 |
| `src/casino/machines/roue/tirage.js`  | Probabilités exactes des thèmes et visite de trois souvenirs.     |
| `src/components/FichesInventions.jsx` | Fiches partagées, sources et identification des fictions.         |
| `public/mascotte/`                    | Silhouette autonome et provenance du dessin.                      |

Le contrôleur est indépendant de React ; son horloge et son stockage sont injectables.
Les événements sont identifiés par l'ouverture et la partie, jamais déduits des compteurs
globaux. Les actions contrôlent leur cible au clic et se désinscrivent au démontage.
Le contrat des machines est préservé : `Jeu` reçoit toujours `{ fermer }`.

Mémo ne gère aucun gain. Les jetons restent manipulés par `useProgression()` dans les jeux.
La sélection de la Roue passe par l'API existante de `src/ia/index.js` : il s'agit d'un repli
heuristique local favorisant les inventions inconnues ou ratées, annoncé comme tel à l'écran.
Aucun modèle n'est téléchargé et aucune donnée n'est envoyée à un service d'IA.

Stockage : `casino-inventions:mascotte:v1` pour les préférences et
`casino-inventions:mascotte:session:v1` pour l'accueil de l'onglet. Ni Firebase ni la clé
de progression ne sont utilisés pour enregistrer ces réglages.

## Vérifier et relancer

```bash
npm ci
npm run dev
npm run check
npm run test:navigateur
```

Sous Windows, la recette utilise Edge installé. Sous Linux, préparer Chromium avec
`npx playwright install --with-deps chromium`. La CI exécute les tests de logique et les
scénarios navigateur. Les captures et traces d'échec vont dans `resultats-tests/`, ignoré par Git.

Les deux nouvelles dépendances sont réservées au développement : `@playwright/test`
rejoue les interactions dans un vrai navigateur, et `@axe-core/playwright` contrôle
automatiquement les règles d'accessibilité. Elles ne sont pas incluses dans le site livré.

## Démonstration courte

1. Dans une nouvelle session d'onglet, activer « Découvrir le Jackpot » depuis l'accueil.
2. Lancer, répondre, puis demander l'aide pour rejoindre les fiches. Le conseil de résultat
   automatique dépend du délai choisi ; l'aide manuelle répond immédiatement.
3. Ouvrir les réglages : montrer réduction, silence et fréquence, puis recharger pour vérifier
   la mémorisation. L'aide reste disponible à la demande.
4. Montrer la Roue gratuite, ses probabilités et les souvenirs du futur clairement identifiés.

Le scénario à zéro jeton dispose d'un profil de test isolé dans la recette Playwright.
Le lancer avec `npm run test:navigateur -- --grep secours`. Aucun bouton de triche n'est
ajouté à l'application publique.

La [recette](recette.md) précise les preuves obtenues, les correctifs trouvés à chaque
itération et les opérations de livraison restant à l'équipe.
