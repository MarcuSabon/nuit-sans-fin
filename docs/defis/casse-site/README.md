# Défi Hub UPPA — Casse-site (thème « Fun »)

Revisiter le casse-briques : les briques peuvent être des éléments du site ou des données, mais
**on doit casser quelque chose**.

**État** : développé sur la branche `dev-cgemini`, **pas encore fusionné dans `dev`** (ni donc
dans le site en ligne). Une fois fusionné, lien direct :
<https://nuit-sans-fin.web.app/?machine=casse-site> (ou, dans le casino 3D, la borne d'arcade
« Casse-site » du bar, touche F).

## Notre réponse : on casse pour se souvenir

Les souvenirs du futur du musée s'effacent, recouverts par ses plaques. On lance un soleil
contre le mur : sa lumière brise les plaques, et chaque plaque brisée dévoile un morceau du
souvenir. Quand le mur tombe, la fiche de l'invention apparaît, et le visiteur gagne 3 jetons
du casino.

- **Trois murs** aux dispositions différentes : la façade, la pyramide, le damier.
- **Plaques renforcées** (deux coups, fissure visible) et **plaques explosives** (✸) qui fissurent
  leurs voisines, avec réaction en chaîne.
- **Capsules** : raquette large ↔, deux soleils de plus ●●, soleil ralenti ≈, et un malus, la
  raquette réduite ><.
- Le **soleil accélère** à chaque plaque cassée (×1 à ×1,5, affiché).
- **L'IA du musée choisit le souvenir caché** derrière le mur (inventions jamais vues d'abord) et
  annonce sa catégorie en indice.
- Le mur en cours est sauvegardé dans le navigateur.

## Accessibilité

Jouable au clavier (flèches ou Q/D, Espace pour lancer, Échap pour la pause), à la souris ou au
doigt ; score, vies et bonus annoncés aux lecteurs d'écran ; **mode tour par tour** (choisir une
plaque dans une liste), activé d'office si le système demande moins d'animations ; sons
synthétisés coupés par défaut ; français et anglais.

## Pour aller plus loin (sur la branche `dev-cgemini`)

- Code : `src/casino/machines/casse-site/`.
- [Suivi du défi](https://github.com/MarcuSabon/nuit-sans-fin/blob/dev-cgemini/docs/TODO-casse-site.md)
  et [texte de restitution avec la démo de 5 minutes](https://github.com/MarcuSabon/nuit-sans-fin/blob/dev-cgemini/docs/RESTITUTION-casse-site.md).
- Issue : #19.
