# Défi CESI Arras — Faire revenir une mascotte d'antan : Mémo

Mémo, le jeton des souvenirs, accompagne le visiteur du Casino des Inventions. Il explique une
action au bon moment, propose un raccourci utile et respecte les réglages du visiteur. Son
dessin et ses expressions sont originaux. Sujet :
[le défi sur le site de la Nuit de l'Info](https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a).

**État** : développé sur la branche `dev-mascotte`, pas encore fusionné dans `dev`
(pull request #32 ouverte). Aperçu en ligne de l'intégration :
<https://nuit-sans-fin--pr33-fix-integration-masc-p818bzib.web.app>.

## Ce que fait Mémo

| Situation                         | Réaction de Mémo                                   | Action proposée                           |
| --------------------------------- | -------------------------------------------------- | ----------------------------------------- |
| Arrivée dans le menu              | Il se présente, une fois par session d'onglet      | Ouvrir les règles du Jackpot sans miser   |
| Solde insuffisant dans le Jackpot | Il explique le secours gratuit                     | Placer le focus sur le bouton de 3 jetons |
| Réponse validée au quiz           | Encouragement, ou invitation à comprendre l'erreur | Relire les fiches de la partie            |

L'« Aide de Mémo » se demande aussi à tout moment.

## Le visiteur garde le contrôle

- **Réduire** replie le conseil ; **Faire taire** coupe les suggestions automatiques (l'aide
  demandée reste disponible).
- **Fréquence** : à la demande, discrète (une suggestion par minute au plus) ou bavarde.
- **Mode Clippy** : un ton volontairement insistant, à activer exprès.
- Les réglages sont retenus dans le navigateur ; **Réinitialiser** ne touche pas à la progression.
- Jamais de relance à intervalle fixe, jamais de focus volé, rien pendant une question.

## Démo courte

1. Dans un nouvel onglet, « Découvrir le Jackpot » depuis l'accueil.
2. Jouer, répondre, puis demander l'aide pour rejoindre les fiches.
3. Ouvrir les réglages : réduire, faire taire, changer la fréquence, puis recharger la page pour
   montrer que c'est retenu.

## Pour aller plus loin (sur la branche `dev-mascotte`)

Le dossier `docs/mascotte/` de la branche contient la présentation complète, le cadrage, la
recette (tests Playwright et audit axe, clavier, 375 px, zoom 200 %) et les sources :
[docs/mascotte sur GitHub](https://github.com/MarcuSabon/nuit-sans-fin/tree/dev-mascotte/docs/mascotte).
