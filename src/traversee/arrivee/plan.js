// Plan du quai de Coquelles (arrivée en navette) : bords du quai, personnages, porte du
// wagon, obstacles et ligne dorée. Données pures, lues par Quai.jsx.
// Le quai : on reste dessus (pas de chute sur les voies).
export const QUAI = { x1: -16, x2: 16, z1: 0.5, z2: 5.6 }
export const DEPART_QUAI = { x: -12.5, z: 3.2, cap: Math.PI / 2, inclinaison: 0 }
export const Z_TRAIN = -1.7

// Ce qu'on peut aborder avec F : personnages et porte du wagon (position au sol).
// Les personnages se tournent un peu vers le visiteur qui arrive (rotation 0 = vers +z).
export const CIBLES = [
  { id: 'agent', x: -8.5, z: 5.0, rotation: -2.5, modele: 'personnage-female-d', echelle: 1 },
  { id: 'douanier', x: -3, z: 5.0, rotation: -2.5, modele: 'personnage-male-b', echelle: 1 },
  {
    id: 'enfant',
    x: 4.5,
    z: 4.6,
    rotation: -2.36,
    modele: 'personnage-male-f',
    echelle: 0.6,
  },
  { id: 'porte', x: 0, z: 0.2 },
]
export const PORTEE = 2.6
export const CHAMP = Math.cos((55 * Math.PI) / 180)

// Obstacles ronds (personnages, bancs, lampadaires, horloge) : on glisse le long.
export const OBSTACLES = [
  ...CIBLES.filter((c) => c.id !== 'porte').map((c) => ({ x: c.x, z: c.z, r: 0.45 })),
  ...[-10.5, 7, 11].map((x) => ({ x, z: 5.3, r: 0.9 })),
  ...[-14, -6, 2.2, 9].map((x) => ({ x, z: 5.5, r: 0.25 })),
  { x: -3, z: 5.7, r: 0.9 }, // cabine du douanier
]

// Ligne dorée au sol : du départ à la porte ouverte.
export const LIGNE = [
  { x: -12.5, z: 3.2 },
  { x: 0, z: 3.2 },
  { x: 0, z: 0.7 },
]
