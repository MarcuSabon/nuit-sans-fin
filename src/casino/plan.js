// Plan du casino : les salles, les murs (avec leurs portes) et le décor fixe.
// Une seule source pour l'affichage (Salle.jsx, Decor.jsx) et pour les collisions (deplacement.js).
//
//            ┌──────────── mur du fond (z = -10) ────────────┐
//  ┌─────────┤  rangée de machines à sous (contre le mur)    ├─────────┐
//  │Blackjack│  îlot de machines   |allée|   îlot de machines│ Roulette│
//  │         ⌐ porte               |     |                   ⌐ porte   │
//  │ x < -13 │  îlot de machines   |     |   îlot de machines│ x > 13  │
//  └─────────┤                  entrée (départ)              ├─────────┘
//            └──────────────────────────────────────────────┘ z = 10
//
// Repère : x vers la droite, z vers l'entrée ; « rotation » 0 = façade tournée vers +z.

export const HAUTEUR_MURS = 6
export const EPAISSEUR_MUR = 0.2

// Salles : rectangles au sol (x1 < x2, z1 < z2).
export const SALLES = [
  { id: 'hall', nom: 'Le hall des machines à sous', x1: -13, x2: 13, z1: -10, z2: 10 },
  { id: 'blackjack', nom: 'Salle du Blackjack', x1: -27, x2: -13, z1: -7, z2: 7 },
  { id: 'roulette', nom: 'Salle de la Roulette', x1: 13, x2: 27, z1: -7, z2: 7 },
]

// Portes entre le hall et les salles latérales (sur les murs x = ±13).
export const PORTE = { z1: -2.5, z2: 0.5, hauteur: 3.4 }
export const PORTES = [
  { x: -13, nom: '♠ Blackjack' },
  { x: 13, nom: 'Roulette ●' },
]

// Murs = boîtes au sol { x1, x2, z1, z2 }. Un mur avec une porte est coupé en deux morceaux.
const e = EPAISSEUR_MUR / 2
function murX(x, z1, z2) {
  return { x1: x - e, x2: x + e, z1, z2 }
}
function murZ(z, x1, x2) {
  return { x1, x2, z1: z - e, z2: z + e }
}
export const MURS = [
  // Hall
  murZ(-10, -13, 13),
  murZ(10, -13, 13),
  murX(-13, -10, PORTE.z1),
  murX(-13, PORTE.z2, 10),
  murX(13, -10, PORTE.z1),
  murX(13, PORTE.z2, 10),
  // Salle du Blackjack
  murZ(-7, -27, -13),
  murZ(7, -27, -13),
  murX(-27, -7, 7),
  // Salle de la Roulette
  murZ(-7, 13, 27),
  murZ(7, 13, 27),
  murX(27, -7, 7),
]

// Machines à sous de décor : éteintes, non jouables. Les machines jouables (registre.js)
// s'insèrent dans les trous laissés exprès dans ces rangées.
function rangee(xs, z, rotation) {
  return xs.map((x) => ({ x, z, rotation }))
}
const AILE_GAUCHE = [-9, -7.5, -6, -4.5, -3]
const AILE_DROITE = [3, 4.5, 6, 7.5, 9]
const FOND = [-11, -9.5, -8, -6.5, -5, -3.5]
const trou = (x, z) => (m) => !(m.x === x && m.z === z)

export const MACHINES_DECOR = [
  // Contre le mur du fond (trou au centre pour la Roue de la fortune).
  ...rangee(FOND, -9.2, 0),
  ...rangee(
    FOND.map((x) => -x),
    -9.2,
    0,
  ),
  // Îlot du fond : deux rangées dos à dos.
  ...rangee([...AILE_GAUCHE, ...AILE_DROITE], -4.4, Math.PI),
  ...rangee([...AILE_GAUCHE, ...AILE_DROITE], -3.4, 0),
  // Îlot de l'entrée : deux rangées dos à dos (trou pour le Jackpot, face à l'entrée).
  ...rangee([...AILE_GAUCHE, ...AILE_DROITE], 1.6, Math.PI),
  ...rangee([...AILE_GAUCHE, ...AILE_DROITE], 2.6, 0).filter(trou(-3, 2.6)),
]
export const TAILLE_MACHINE_DECOR = { largeur: 1.2, profondeur: 0.9 }

// Tables de décor dans les salles latérales (non jouables).
export const TABLES_BLACKJACK = [
  { x: -24, z: -4, rotation: Math.PI / 2 },
  { x: -24, z: 4, rotation: Math.PI / 2 },
  { x: -18, z: -5, rotation: 0 },
  { x: -18, z: 4.5, rotation: Math.PI },
]
export const TABLES_ROULETTE = [
  { x: 24, z: -4 },
  { x: 24, z: 4 },
  { x: 18, z: -5 },
  { x: 18, z: 4.5 },
]
export const RAYON_TABLE = 1.1

// Obstacles pour les collisions : boîtes (murs, rangées de machines) et cercles (tables).
function boiteDeRangee(xs, z1, z2) {
  const demi = TAILLE_MACHINE_DECOR.largeur / 2
  return { x1: Math.min(...xs) - demi, x2: Math.max(...xs) + demi, z1, z2 }
}
const demiProf = TAILLE_MACHINE_DECOR.profondeur / 2
export const BOITES = [
  ...MURS,
  boiteDeRangee(FOND, -9.2 - demiProf, -9.2 + demiProf),
  boiteDeRangee(
    FOND.map((x) => -x),
    -9.2 - demiProf,
    -9.2 + demiProf,
  ),
  boiteDeRangee(AILE_GAUCHE, -4.4 - demiProf, -3.4 + demiProf),
  boiteDeRangee(AILE_DROITE, -4.4 - demiProf, -3.4 + demiProf),
  boiteDeRangee(AILE_GAUCHE, 1.6 - demiProf, 2.6 + demiProf),
  boiteDeRangee(AILE_DROITE, 1.6 - demiProf, 2.6 + demiProf),
]
export const CERCLES = [...TABLES_BLACKJACK, ...TABLES_ROULETTE].map(({ x, z }) => ({
  x,
  z,
  rayon: RAYON_TABLE,
}))
