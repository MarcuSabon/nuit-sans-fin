// Plan de l'arrivée en navette : le quai de Coquelles (bords, personnages, porte du
// wagon, décor, obstacles, ligne dorée), puis l'intérieur du train (wagon, wagon-musée, porte
// du casino). Données pures, lues par Quai.jsx, Interieur.jsx et leurs voisins.
//
// Repère : le quai va de x = -16 à 16 ; la navette est côté z négatif, la façade du bâtiment
// voyageurs côté z positif ; le visiteur part à l'ouest du quai et regarde vers l'est (+x),
// où le tunnel s'ouvre au loin.
import { INVENTIONS } from '../../data/inventions.js'

// Le quai : on reste dessus (pas de chute sur les voies).
export const QUAI = { x1: -16, x2: 16, z1: 0.5, z2: 5.6 }
export const DEPART_QUAI = { x: -12.5, z: 3.2, cap: Math.PI / 2, inclinaison: 0 }
// Axe de la voie et face de la navette côté quai (entre les deux : le vide, les roues).
export const Z_TRAIN = -2.2
export const FACE_TRAIN = Z_TRAIN + 1.5
// Façade du bâtiment voyageurs (face tournée vers le quai) et dessous de la marquise.
export const Z_FACADE = 6.3
export const HAUT_MARQUISE = 5.6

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

// --- Décor (sans dialogue) ---

// Marquise : une poutre tous les 4 m, des piliers en fonte (pas devant la porte du wagon).
export const POUTRES = Array.from({ length: 11 }, (_, i) => -20 + i * 4)
export const PILIERS = [-16, -8, 8, 16].map((x) => ({ x, z: 1.6 }))
// Lampadaires : quatre au bord du quai, deux contre la façade.
export const LAMPADAIRES = [
  { x: -12, z: 1.6 },
  { x: -4, z: 1.6 },
  { x: 4, z: 1.6 },
  { x: 12, z: 1.6 },
  { x: -14, z: 5.5 },
  { x: 9, z: 5.5 },
]
export const BANCS = [-10.5, 7, 11, 15].map((x) => ({ x, z: 5.3 }))
export const POUBELLES = [
  { x: -12.8, z: 5.7 },
  { x: 5.9, z: 5.7 },
  { x: 13.2, z: 5.7 },
]
export const PLANTES = [
  { x: -15.4, z: 5.75 },
  { x: -0.6, z: 5.8 },
  { x: 16.3, z: 5.75 },
]
export const DISTRIBUTEUR = { x: -5.7, z: 5.75 }
export const CABINE = { x: -3, z: 5.8 }
// Tableau des départs suspendu au-dessus du quai, face au visiteur qui arrive.
export const TABLEAU = { x: -5, y: 3.75, z: 3.2 }
// Horloge et nom de la gare sur la façade, affiches entre les fenêtres.
export const HORLOGE = { x: 5, y: 4.45 }
export const NOM_GARE = { x: -6, y: 4.45 }
export const AFFICHES = [-16, -12, 4, 8]
// Fenêtres et portes vitrées du rez-de-chaussée, tous les 4 m.
export const OUVERTURES = Array.from({ length: 12 }, (_, i) => {
  const x = -22 + i * 4
  return { x, porte: x === -18 || x === 2 || x === 14 }
})

// Voyageurs en décor (modèles Kenney) : on ne leur parle pas.
export const VOYAGEURS = [
  // Une voyageuse qui attend, tournée vers la navette.
  { id: 'attend', x: -12.2, z: 5.0, rotation: Math.PI, modele: 'personnage-female-b' },
  // Un voyageur qui lit son journal, au bord du quai.
  {
    id: 'lit',
    x: 12.6,
    z: 2.8,
    rotation: -Math.PI / 2,
    modele: 'personnage-male-c',
    journal: true,
  },
  // Un voyageur et ses valises, au bout du quai.
  { id: 'valises', x: 14.4, z: 4.4, rotation: Math.PI * 0.85, modele: 'personnage-male-e' },
]
export const VALISES = [
  { x: 5.1, z: 4.5, l: 0.45, h: 0.6, p: 0.25, couleur: 'rouge' }, // celle de l'enfant
  { x: 13.8, z: 4.1, l: 0.5, h: 0.7, p: 0.28, couleur: 'or' },
  { x: 15.0, z: 4.2, l: 0.42, h: 0.55, p: 0.24, couleur: 'rouge' },
  { x: 15.05, z: 4.2, l: 0.32, h: 0.3, p: 0.2, couleur: 'violet', y: 0.55 },
]
// Pigeons qui picorent (x, z, orientation).
export const PIGEONS = [
  { x: 6.4, z: 2.3, r: 0.4 },
  { x: 6.9, z: 1.95, r: 2.2 },
  { x: 7.3, z: 2.55, r: -1.2 },
  { x: -14.4, z: 2.5, r: 1.1 },
  { x: -13.9, z: 2.05, r: -2.6 },
  { x: 1.7, z: 4.4, r: 3 },
]

// Obstacles ronds : on glisse le long.
export const OBSTACLES = [
  ...CIBLES.filter((c) => c.id !== 'porte').map((c) => ({ x: c.x, z: c.z, r: 0.45 })),
  ...VOYAGEURS.map((v) => ({ x: v.x, z: v.z, r: 0.45 })),
  ...BANCS.map(({ x, z }) => ({ x, z, r: 0.9 })),
  ...PILIERS.map(({ x, z }) => ({ x, z, r: 0.3 })),
  ...LAMPADAIRES.map(({ x, z }) => ({ x, z, r: 0.25 })),
  ...POUBELLES.map(({ x, z }) => ({ x, z, r: 0.3 })),
  ...PLANTES.map(({ x, z }) => ({ x, z, r: 0.4 })),
  ...VALISES.filter((v) => !v.y).map(({ x, z }) => ({ x, z, r: 0.3 })),
  { ...DISTRIBUTEUR, r: 0.6 },
  { ...CABINE, r: 0.9 }, // cabine du douanier
]

// Ligne dorée au sol : du départ à la porte ouverte.
export const LIGNE = [
  { x: -12.5, z: 3.2 },
  { x: 0, z: 3.2 },
  { x: 0, z: 0.7 },
]

// --- À bord : wagon des voyageurs, wagon-musée, porte du casino ---
// L'avant du train est vers les x négatifs. Le visiteur monte par la porte du wagon (côté
// +z), passe le soufflet, longe les vitrines du wagon-musée et entre dans le casino par la
// porte dorée tout au bout.
export const WAGON = { x1: -6, x2: 6, z1: -1.5, z2: 1.5, hauteur: 2.5 }
export const MUSEE = { x1: -25, x2: -7, z1: -2, z2: 2, hauteur: 2.8 }
export const SOUFFLET = { x1: MUSEE.x2, x2: WAGON.x1, demi: 0.7 } // passage entre les deux
export const PORTE_WAGON = { x: -2.5, largeur: 1.3 } // dans la paroi z = WAGON.z2
export const PORTE_CASINO = { x: MUSEE.x1, demi: 0.85 } // dans la paroi avant du musée
// Debout dans l'allée, à côté de sa place (Interieur.jsx : on s'y lève après le départ).
export const DEPART_WAGON = { x: 1.75, z: 0, cap: -Math.PI / 2, inclinaison: 0 }
// Revenu du casino par sa porte dorée : juste devant elle, tourné vers les vitrines.
export const DEPART_MUSEE = { x: MUSEE.x1 + 1.6, z: 0, cap: Math.PI / 2, inclinaison: 0 }

// Sièges : deux rangées tournées vers l'avant, sauf devant la porte.
export const SIEGES = [-4.9, -3.6, 0.2, 1.6, 3, 4.4].flatMap((x) =>
  [-0.95, 0.95].map((z) => ({ x, z })),
)

// Vitrines du wagon-musée : quatre de chaque côté, une invention chacune (cartel au mur).
export const VITRINES = [-9.5, -13.5, -17.5, -21.5].flatMap((x) =>
  [-1, 1].map((cote) => ({ x, z: cote * (MUSEE.z2 - 0.5), cote })),
)

// Zones où l'on peut marcher, pour le centre du visiteur (rayon déjà retiré).
const R = 0.3
export const RAYON_TRAIN = R
export const SOLS_TRAIN = [
  { x1: WAGON.x1 + R, x2: WAGON.x2 - R, z1: WAGON.z1 + R, z2: WAGON.z2 - R },
  { x1: SOUFFLET.x1 - 0.5, x2: SOUFFLET.x2 + 0.5, z1: -SOUFFLET.demi + R, z2: SOUFFLET.demi - R },
  { x1: MUSEE.x1 + R, x2: MUSEE.x2 - R, z1: MUSEE.z1 + R, z2: MUSEE.z2 - R },
  // Le seuil de la porte du casino : on y entre en avançant.
  { x1: MUSEE.x1 - 0.6, x2: MUSEE.x1 + 0.5, z1: -PORTE_CASINO.demi + R, z2: PORTE_CASINO.demi - R },
]
// Obstacles rectangulaires (sièges, vitrines), élargis du rayon du visiteur.
export const MEUBLES_TRAIN = [
  ...SIEGES.map(({ x, z }) => ({
    x1: x - 0.35 - R,
    x2: x + 0.41 + R,
    z1: z - 0.375 - R,
    z2: z + 0.375 + R,
  })),
  ...VITRINES.map(({ x, z }) => ({
    x1: x - 0.5 - R,
    x2: x + 0.5 + R,
    z1: z - 0.35 - R,
    z2: z + 0.35 + R,
  })),
]
// Au-delà de cette ligne, on est entré dans le casino.
export const SEUIL_CASINO = MUSEE.x1 - 0.2

// Le wagon-musée expose les inventions les plus récentes du catalogue, une par vitrine.
export const EXPOSITION = [...INVENTIONS]
  .sort((a, b) => b.annee - a.annee)
  .slice(0, VITRINES.length)
  .map((inv, i) => ({ inv, vitrine: VITRINES[i] }))

// Ce qu'on vise avec F à bord : une vitrine (devant elle, côté allée) ou la porte du casino.
export const CIBLES_TRAIN = [
  ...EXPOSITION.map(({ inv, vitrine }) => ({
    id: `expo-${inv.id}`,
    x: vitrine.x,
    z: vitrine.z * 0.8,
  })),
  { id: 'casino', x: MUSEE.x1 + 0.2, z: 0 },
]
