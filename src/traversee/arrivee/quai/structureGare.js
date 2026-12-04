// Structure de la gare de Coquelles : toutes les boîtes du décor (marquise, piliers,
// lampadaires, façade, bancs, poubelles, distributeur, cabine), rangées par matériau pour
// être dessinées en un appel chacune (Lot.jsx). Données pures, calculées une fois.
import {
  BANCS,
  CABINE,
  DISTRIBUTEUR,
  HAUT_MARQUISE,
  HORLOGE,
  LAMPADAIRES,
  NOM_GARE,
  OUVERTURES,
  PILIERS,
  POUBELLES,
  POUTRES,
  TABLEAU,
  AFFICHES,
  Z_FACADE as ZF,
  Z_TRAIN,
} from '../plan'

export const LONGUEUR = 48 // quai et façade, plus longs que la zone où l'on marche
const ANGLE_CONSOLE = Math.PI / 4

export function construireGare() {
  const b = { fonte: [], sombre: [], vitres: [], creme: [], or: [], metal: [], bois: [] }
  const b2 = { poteaux: [], lanternes: [], halos: [], poubelles: [], couvercles: [] }
  const yPoutre = HAUT_MARQUISE + 0.17
  const zPoutre = (Z_TRAIN + ZF) / 2
  // Marquise : poutres transversales, consoles contre la façade, pannes, bandeau avant.
  for (const x of POUTRES) {
    b.fonte.push({ p: [x, yPoutre, zPoutre], s: [0.16, 0.35, ZF - Z_TRAIN + 0.2] })
    b.fonte.push({
      p: [x, HAUT_MARQUISE - 0.4, ZF - 0.4],
      s: [0.1, 0.1, 1.13],
      r: [ANGLE_CONSOLE, 0, 0],
    })
  }
  for (const z of [Z_TRAIN + 0.2, 0.2, 2.4, 4.4]) {
    b.fonte.push({ p: [0, HAUT_MARQUISE + 0.4, z], s: [42, 0.12, 0.12] })
  }
  b.fonte.push({ p: [0, yPoutre, Z_TRAIN - 0.05], s: [42.2, 0.5, 0.1] })
  b.or.push({ p: [0, HAUT_MARQUISE - 0.06, Z_TRAIN - 0.11], s: [42.2, 0.06, 0.04] })
  // Piliers en fonte : socle, fût, chapiteau, deux jambes de force.
  for (const { x, z } of PILIERS) {
    b.fonte.push({ p: [x, 0.25, z], s: [0.45, 0.5, 0.45] })
    b.fonte.push({ p: [x, HAUT_MARQUISE - 0.25, z], s: [0.4, 0.25, 0.4] })
    for (const cote of [-1, 1]) {
      b.fonte.push({
        p: [x, HAUT_MARQUISE - 0.6, z + cote * 0.5],
        s: [0.08, 0.08, 1.38],
        r: [-cote * 0.76, 0, 0],
      })
    }
    b2.poteaux.push({ p: [x, HAUT_MARQUISE / 2, z], s: [0.13, HAUT_MARQUISE, 0.13] })
  }
  // Lampadaires : poteau, lanterne, chapeau ; une flaque de lumière dessous.
  for (const { x, z } of LAMPADAIRES) {
    b.fonte.push({ p: [x, 0.15, z], s: [0.3, 0.3, 0.3] })
    b.fonte.push({ p: [x, 4.0, z], s: [0.36, 0.08, 0.36] })
    b2.poteaux.push({ p: [x, 1.85, z], s: [0.07, 3.7, 0.07] })
    b2.lanternes.push({ p: [x, 3.75, z], s: 0.22 })
    b2.halos.push({ p: [x, 0.015, z], s: 2.2 })
  }
  // Façade : soubassement, corniche, fenêtres et portes vitrées éclairées.
  b.sombre.push({ p: [0, 0.22, ZF - 0.02], s: [LONGUEUR, 0.44, 0.06] })
  b.creme.push({ p: [0, 3.3, ZF - 0.05], s: [LONGUEUR, 0.2, 0.12] })
  for (const { x, porte } of OUVERTURES) {
    const y = porte ? 1.4 : 1.8
    const h = porte ? 2.8 : 2.4
    b.sombre.push({ p: [x, y, ZF - 0.01], s: [1.9, h, 0.04] })
    b.vitres.push({ p: [x, y, ZF - 0.03], s: [1.7, h - 0.2, 0.03] })
    b.sombre.push({ p: [x, y, ZF - 0.05], s: [0.06, h - 0.2, 0.02] })
    b.sombre.push({ p: [x, porte ? 2.25 : 2.45, ZF - 0.05], s: [1.7, 0.06, 0.02] })
    if (porte) {
      for (const cote of [-1, 1])
        b.or.push({ p: [x + cote * 0.15, 1.1, ZF - 0.07], s: [0.04, 0.5, 0.03] })
    }
    b2.halos.push({ p: [x, 0.014, ZF - 0.5], s: 1.3 })
  }
  // Nom de la gare : panneau sombre, cadre doré.
  b.or.push({ p: [NOM_GARE.x, NOM_GARE.y, ZF - 0.005], s: [7.8, 1.4, 0.02] })
  b.sombre.push({ p: [NOM_GARE.x, NOM_GARE.y, ZF - 0.02], s: [7.6, 1.2, 0.03] })
  // Horloge : un disque de fonte derrière le cadran.
  b.fonte.push({ p: [HORLOGE.x, HORLOGE.y, ZF - 0.04], s: [1.85, 1.85, 0.06] })
  // Cadres dorés des affiches.
  for (const x of AFFICHES) b.or.push({ p: [x, 1.95, ZF - 0.015], s: [1.12, 1.52, 0.03] })
  // Tableau des départs : cadre et deux tiges jusqu'à la panne.
  const { x: tx, y: ty, z: tz } = TABLEAU
  b.fonte.push({ p: [tx, ty, tz], s: [0.14, 1.12, 2.78] })
  const hautTige = HAUT_MARQUISE + 0.34
  for (const cote of [-1, 1]) {
    b.metal.push({
      p: [tx, (ty + 0.56 + hautTige) / 2, tz + cote * 1.1],
      s: [0.04, hautTige - ty - 0.56, 0.04],
    })
  }
  // Bancs : assise et dossier en bois, pieds en fonte.
  for (const { x, z } of BANCS) {
    b.bois.push({ p: [x, 0.45, z], s: [1.8, 0.08, 0.45] })
    b.bois.push({ p: [x, 0.82, z + 0.22], s: [1.8, 0.36, 0.06] })
    for (const cote of [-1, 1])
      b.fonte.push({ p: [x + cote * 0.75, 0.22, z], s: [0.07, 0.44, 0.42] })
  }
  // Poubelles.
  for (const { x, z } of POUBELLES) {
    b2.poubelles.push({ p: [x, 0.4, z], s: [0.24, 0.8, 0.24] })
    b2.couvercles.push({ p: [x, 0.82, z], s: [0.27, 0.05, 0.27] })
  }
  // Distributeur de boissons (face lumineuse dessinée à part).
  const { x: dx, z: dz } = DISTRIBUTEUR
  b.sombre.push({ p: [dx + 0.33, 1.2, dz - 0.31], s: [0.14, 0.5, 0.02] })
  b.or.push({ p: [dx, 1.82, dz - 0.31], s: [0.95, 0.16, 0.02] })
  // Cabine du contrôle britannique : guichet éclairé, petit toit.
  b.metal.push({ p: [CABINE.x, 1.1, CABINE.z], s: [1.8, 2.2, 0.6] })
  b.vitres.push({ p: [CABINE.x, 1.45, CABINE.z - 0.31], s: [1.2, 0.6, 0.02] })
  b.sombre.push({ p: [CABINE.x, 2.25, CABINE.z - 0.05], s: [2.0, 0.1, 0.8] })
  return { ...b, ...b2 }
}
