# Sources du catalogue 2006–2046

Les résumés sont rédigés pour le musée. Les années désignent le jalon présenté, notamment
la publication d'une première image, pas nécessairement la fabrication d'un instrument.

| Entrée réelle                | Jalon exposé                                                      | Source primaire                                                                                                                                  |
| ---------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cellules reprogrammées       | 2006 : reprogrammation de cellules adultes de souris.             | [Fondation Nobel, dossier scientifique du prix 2012](https://www.nobelprize.org/prizes/medicine/2012/advanced-information/)                      |
| CRISPR-Cas9                  | 2012 : développement des ciseaux génétiques programmables.        | [Fondation Nobel, communiqué du prix 2020](https://www.nobelprize.org/uploads/2020/10/press-chemistryprize2020.pdf)                              |
| Philae                       | 2014 : arrivée de l'atterrisseur sur la comète 67P.               | [ESA, annonce de l'atterrissage](https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Touchdown!_Rosetta_s_Philae_probe_lands_on_comet) |
| Ombre d'un trou noir         | 2019 : publication de l'image de M87*.                            | [ESO, image de la collaboration EHT](https://www.eso.org/public/images/eso1907a/)                                                                |
| Images scientifiques de Webb | 2022 : présentation d'une première série d'images et de spectres. | [NASA, communiqué du 12 juillet 2022](https://www.nasa.gov/news-release/nasa-reveals-webb-telescopes-first-images-of-unseen-universe/)           |

Le catalogue intègre aussi les fiches du défi terminal :
[LIGO, détection de septembre 2015](https://www.ligo.caltech.edu/page/timeline) et
[Webb, premières images de 2022](https://science.nasa.gov/mission/webb/webbs-first-images/).
Leurs identifiants sont conservés pour les liens et souvenirs épinglés du terminal.

Les neuf entrées de 2027 à 2046 sont des créations narratives de l'équipe, avec
`fiction: true` et `source: null`. Chaque apparition porte « Souvenir du futur — fiction ».
Leur inventeur et leur lieu sont eux aussi explicitement imaginés. Aucune source réelle
ne leur est attribuée.

Le contrôle automatisé `tests/catalogue.test.js` vérifie les bornes chronologiques,
l'unicité des identifiants, les catégories et la distinction fait/fiction.
Des années communes sont possibles ; les quiz doivent accepter les ex æquo.
Il vérifie le schéma, pas le contenu des pages sources.
