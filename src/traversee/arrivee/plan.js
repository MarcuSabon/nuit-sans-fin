// Plan du quai de Coquelles (arrivée en navette) : bords du quai, personnages, porte du
// wagon, décor, obstacles et ligne dorée. Données pures, lues par Quai.jsx et ses voisins
// (Gare.jsx, Navette.jsx, Paysage.jsx), puis du wagon et du wagon-musée.
import { INVENTIONS } from '../../data/inventions'
//
// Repère : le quai va de x = -16 à 16 ; la navette est côté z négatif, la façade du bâtiment
// voyageurs côté z positif ; le visiteur part à l'ouest du quai et regarde vers l'est (+x),
// où le tunnel s'ouvre au loin.

// Le quai : on reste dessus (pas de chute sur les voies). ZONES_QUAI : là où le centre du
// visiteur peut aller (rayon de 0,4 retiré côté façade et aux deux bouts).
export const QUAI = { x1: -16, x2: 16, z1: 0.5, z2: 5.6 }
export const ZONES_QUAI = [{ x1: QUAI.x1 + 0.4, x2: QUAI.x2 - 0.4, z1: QUAI.z1, z2: QUAI.z2 - 0.4 }]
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

// --- Wagon ---
// Repère : l'avant du wagon est côté x négatif (le paysage défile vers +x). Au bout, le
// vestibule (x < VESTIBULE) : porte d'embarquement sur le côté, porte du wagon-musée au fond.
// Fenêtres des deux côtés (z = ±DEMI_LARGEUR) ; l'allée au milieu (|z| < ALLEE).
export const WAGON = { avant: -9, arriere: 8, demiLargeur: 1.5, hauteur: 2.4 }
export const VESTIBULE = -7 // cloison vitrée entre le vestibule et les sièges
export const ALLEE = 0.45
// Baies : deux rangées de sièges face à face autour de deux tables (une de chaque côté).
export const BAIES = [-5.4, -3.2, -1, 1.2, 3.4, 5.6]
export const DEMI_BAIE = 0.72 // de la table au centre d'un siège
export const PLACES_Z = [-1.2, -0.7, 0.7, 1.2] // fenêtre, allée | allée, fenêtre
// sens : +1 si le siège regarde vers +x (il est du côté avant de sa table), -1 sinon.
export const SIEGES = BAIES.flatMap((b) =>
  [-1, 1].flatMap((sens) => PLACES_Z.map((z) => ({ x: b + sens * DEMI_BAIE, z, sens: -sens }))),
)
export const TABLES = BAIES.flatMap((b) => [-0.95, 0.95].map((z) => ({ x: b, z })))

// Le siège du visiteur : côté fenêtre, face à l'avant du wagon (vers le vestibule).
export const ASSIS = { x: 1.2 + DEMI_BAIE, y: 1.15, z: -1.2 }
export const CAP_AVANT = -Math.PI / 2 // vers le vestibule : on voit la porte se fermer
export const CAP_FENETRE = -Math.PI * 0.85 // puis le regard se tourne vers la fenêtre
export const FERMETURE = { debut: 400, duree: 1200 } // porte d'embarquement (ms)
// Debout : dans l'allée à côté de sa place, ou dans le vestibule (retour du casino).
export const DEBOUT_PLACE = { x: ASSIS.x, z: 0, cap: CAP_AVANT, inclinaison: 0 }
export const DEBOUT_VESTIBULE = { x: -8.25, z: 0, cap: Math.PI / 2, inclinaison: 0 }
export const DEMI_PORTE_VESTIBULE = 0.5 // porte du wagon-musée, au fond du vestibule
export const PORTE_EMBARQUEMENT = { x: -8, largeur: 1.1 } // côté +z du vestibule

// Zones où le centre du visiteur peut aller (le rayon de 0,4 m y est déjà retiré).
export const ZONES_WAGON = [
  { x1: -8.3, x2: -7.1, z1: -1.05, z2: 1.05 }, // vestibule
  { x1: -7.4, x2: 6.9, z1: -0.08, z2: 0.08 }, // allée
  { x1: 6.75, x2: 7.55, z1: -1.05, z2: 1.05 }, // coin du chariot, au fond
]

// Ce qu'on peut viser debout (F). portee : distance au-delà de laquelle on ne vise plus.
export const ECRAN_INFO = { x: -6.85, y: 2.0, largeur: 1.3, hauteur: 0.42 }
export const CHARIOT = { x: 7.35, z: 0.55 }
export const TABLE_FAMILLE = { x: -3.2, z: 0.95 }
export const CIBLES_WAGON = [
  { id: 'porte-musee', x: -8.95, z: 0, portee: 2.2 },
  { id: 'ecran', x: ECRAN_INFO.x, z: 0, portee: 2.4 },
  { id: 'passager', x: -7.6, z: -1.0, portee: 2 },
  { id: 'famille', x: TABLE_FAMILLE.x, z: TABLE_FAMILLE.z, portee: 1.8 },
  { id: 'enfant-train', x: -3.2 - DEMI_BAIE, z: 0.7, portee: 1.6 },
  { id: 'chariot', ...CHARIOT, portee: 2 },
  { id: 'siege', x: ASSIS.x, z: ASSIS.z, portee: 1.5 },
]
// Obstacles ronds : le passager debout et le chariot.
export const OBSTACLES_WAGON = [
  { x: -7.6, z: -1.0, r: 0.35 },
  { ...CHARIOT, r: 0.45 },
]

// Le train : vitesse de croisière de la couche proche du paysage, et mise en vitesse.
export const VITESSE_MAX = 30 // unités par seconde
export const MISE_EN_VITESSE = 3000 // ms

// Passagers (modèles Kenney). assis : posé sur un siège (sens = vers où il regarde en x).
// Rotation des modèles : 0 = vers +z.
const VERS_PLUS_X = Math.PI / 2
export const PASSAGERS = [
  {
    id: 'lectrice',
    modele: 'personnage-female-b',
    x: -1 + DEMI_BAIE,
    z: 1.2,
    sens: -1,
    assis: true,
  },
  { id: 'dormeur', modele: 'personnage-male-c', x: 3.4 - DEMI_BAIE, z: 1.2, sens: 1, assis: true },
  {
    id: 'touriste',
    modele: 'personnage-male-e',
    x: 5.6 + DEMI_BAIE,
    z: -1.2,
    sens: -1,
    assis: true,
  },
  {
    id: 'voisine',
    modele: 'personnage-female-e',
    x: -5.4 - DEMI_BAIE,
    z: -1.2,
    sens: 1,
    assis: true,
  },
  // La famille, à la table de jeu : l'enfant (à qui l'on parle) et sa mère.
  {
    id: 'enfant-train',
    modele: 'personnage-male-f',
    x: -3.2 - DEMI_BAIE,
    z: 0.7,
    sens: 1,
    assis: true,
    echelle: 0.6,
  },
  { id: 'mere', modele: 'personnage-female-d', x: -3.2 + DEMI_BAIE, z: 1.2, sens: -1, assis: true },
  // Debout : le passager du vestibule (à qui l'on parle) et le vendeur du chariot.
  { id: 'passager', modele: 'personnage-male-a', x: -7.6, z: -1.0, rotation: VERS_PLUS_X },
  { id: 'vendeur', modele: 'personnage-male-g', x: 7.75, z: 1.0, rotation: -VERS_PLUS_X },
]

// --- Soufflet et wagon-musée (idée et décor de mpsabon) ---
// Accrochés derrière la porte du vestibule : on y passe à pied, le train roule toujours.
// Les inventions les plus importantes du catalogue (`vedette`), dans l'ordre du temps : en
// avançant vers le casino, on remonte de 2006 à 2046, une vitrine à gauche, une à droite.
// Les souvenirs du futur (fiction) se débloquent avec des jetons (musee/deblocages.js).
// Tout au bout, la porte dorée du casino.
export const SOUFFLET = { x1: -10.2, x2: WAGON.avant, demi: 0.7 }
export const MUSEE = { x1: -25.4, x2: SOUFFLET.x1, z1: -2, z2: 2, hauteur: 2.8 }
export const PORTE_CASINO = { x: MUSEE.x1, demi: 0.85 }
const ECART_VITRINES = 2 // mètres entre deux vitrines d'un même côté
export const EXPOSITION = INVENTIONS.filter((inv) => inv.vedette)
  .sort((a, b) => a.annee - b.annee)
  .slice(0, 14)
  .map((inv, i) => {
    const cote = i % 2 ? 1 : -1
    const x = MUSEE.x2 - 1.4 - Math.floor(i / 2) * ECART_VITRINES
    return { inv, vitrine: { x, z: cote * (MUSEE.z2 - 0.5), cote } }
  })
export const VITRINES = EXPOSITION.map(({ vitrine }) => vitrine)
// Revenu du casino par sa porte dorée : juste devant elle, tourné vers les vitrines.
export const DEPART_MUSEE = { x: MUSEE.x1 + 1.6, z: 0, cap: Math.PI / 2, inclinaison: 0 }

// Une fois la porte du vestibule ouverte : on passe par son seuil, le soufflet, le musée.
export const ZONES_MUSEE = [
  { x1: SOUFFLET.x1 - 0.5, x2: WAGON.avant + 0.8, z1: -0.1, z2: 0.1 }, // seuil et soufflet
  { x1: MUSEE.x1 + 0.4, x2: MUSEE.x2 - 0.4, z1: MUSEE.z1 + 0.4, z2: MUSEE.z2 - 0.4 },
]
export const OBSTACLES_MUSEE = VITRINES.map(({ x, z }) => ({ x, z, r: 0.55 }))
export const CIBLES_MUSEE = [
  ...EXPOSITION.map(({ inv, vitrine }) => ({
    id: `expo-${inv.id}`,
    x: vitrine.x,
    z: vitrine.z * 0.8,
    portee: 2,
  })),
  { id: 'porte-casino', x: MUSEE.x1 + 0.3, z: 0, portee: 2.4 },
]
/** Le visiteur est-il passé dans le soufflet ou le musée ? */
export const estAuMusee = (x) => x < WAGON.avant - 0.3
