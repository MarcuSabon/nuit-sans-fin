// Plan du casino « Le Grand Palais », repris de la carte interactive de l'équipe
// (vue de dessus 2200 × 1800 px). Une seule source pour l'affichage (Salle.jsx, Decor.jsx),
// la mini-carte et les collisions (deplacement.js).
//
//   ┌──────────────── Salon VIP & Coffre-fort (nord) ────────────────┐
//   │                     tables VIP · Roue de la fortune              │
//   │   machines à sous ─┘      entrée VIP      └─ machines à sous     │
//   │                     Bar Lounge (comptoir)                        │
//   │ Salle du Blackjack │                      │ Salle de la Roulette  │
//   │   (ouest)          │     allée centrale    │   (est)              │
//   │                    Hall d'entrée & Accueil (sud) — départ         │
//   └──────────────────────────────────────────────────────────────────┘
//
// Conversion : 50 px de la carte = 1 m. x vers l'est, z vers le sud (l'entrée) ;
// « rotation » 0 = façade tournée vers le sud (+z).

const PX_PAR_METRE = 50
const X = (px) => (px - 1100) / PX_PAR_METRE
const Z = (py) => (py - 900) / PX_PAR_METRE
/** Rectangle de la carte { x, y, w, h } en px → boîte au sol { x1, x2, z1, z2 } en mètres. */
const boite = ({ x, y, w, h }) => ({ x1: X(x), x2: X(x + w), z1: Z(y), z2: Z(y + h) })
const centre = ({ x1, x2, z1, z2 }) => ({ x: (x1 + x2) / 2, z: (z1 + z2) / 2 })

export const HAUTEUR_MURS = 5
export const ENCEINTE = boite({ x: 80, y: 60, w: 2040, h: 1680 })

// Zones : servent à colorer le sol, à afficher le nom du lieu et à la mini-carte.
// (L'ordre compte : la première zone qui contient le visiteur donne son nom.)
export const ZONES = [
  { id: 'accueil', nom: "Hall d'entrée & Accueil", ...boite({ x: 750, y: 1320, w: 700, h: 400 }) },
  { id: 'blackjack', nom: 'Salle du Blackjack', ...boite({ x: 120, y: 760, w: 720, h: 660 }) },
  { id: 'roulette', nom: 'Salle de la Roulette', ...boite({ x: 1360, y: 760, w: 720, h: 660 }) },
  {
    id: 'bar',
    nom: 'Bar Lounge & Machines à sous',
    ...boite({ x: 640, y: 560, w: 920, h: 520 }),
  },
  { id: 'vip', nom: 'Salon VIP & Coffre-fort', ...boite({ x: 750, y: 100, w: 700, h: 420 }) },
]
export const NOM_HORS_ZONE = 'Allée centrale'

/** Nom du lieu où se trouve le visiteur. */
export function zoneA(x, z) {
  const zone = ZONES.find((r) => x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2)
  return zone?.nom ?? NOM_HORS_ZONE
}

// Murs (les passages entre les salles sont simplement des trous entre les murs).
export const MURS = [
  // Enceinte
  { x: 80, y: 60, w: 2040, h: 30 },
  { x: 80, y: 1710, w: 2040, h: 30 },
  { x: 80, y: 60, w: 30, h: 1680 },
  { x: 2090, y: 60, w: 30, h: 1680 },
  // Hall d'entrée
  { x: 720, y: 1340, w: 30, h: 370 },
  { x: 1450, y: 1340, w: 30, h: 370 },
  // Salle du Blackjack : cloison est et cloison nord
  { x: 820, y: 760, w: 30, h: 340 },
  { x: 110, y: 740, w: 460, h: 30 },
  // Salle de la Roulette : cloison ouest et cloison nord
  { x: 1350, y: 760, w: 30, h: 340 },
  { x: 1630, y: 740, w: 460, h: 30 },
  // Salon VIP, avec son entrée au centre
  { x: 720, y: 90, w: 30, h: 430 },
  { x: 1450, y: 90, w: 30, h: 430 },
  { x: 720, y: 500, w: 260, h: 30 },
  { x: 1220, y: 500, w: 260, h: 30 },
  // Blocs pleins : les recoins vides et sans intérêt de la carte sont fermés (pas d'impasse
  // où se perdre). Nord-ouest et nord-est (à côté du salon VIP), sud-ouest et sud-est (à côté du
  // hall d'entrée). Un passage reste ouvert entre chaque salle de jeu et le bar.
  { x: 110, y: 90, w: 490, h: 650 },
  { x: 600, y: 90, w: 120, h: 410 },
  { x: 1600, y: 90, w: 490, h: 650 },
  { x: 1480, y: 90, w: 120, h: 410 },
  { x: 110, y: 1420, w: 610, h: 290 },
  { x: 1480, y: 1420, w: 610, h: 290 },
].map(boite)

// Tapis rouge : il guide le visiteur en boucle à travers tout le casino.
export const TAPIS_ROUGE = [
  [1100, 1680],
  [1100, 1250],
  [480, 1250],
  [480, 920],
  [680, 660],
  [1100, 660],
  [1100, 340],
  [1100, 660],
  [1520, 660],
  [1720, 920],
  [1720, 1250],
  [1100, 1250],
].map(([x, y]) => ({ x: X(x), z: Z(y) }))
export const LARGEUR_TAPIS = 66 / PX_PAR_METRE
export const LARGEUR_BORDURE = 78 / PX_PAR_METRE

// Panneaux d'orientation (au-dessus des allées).
export const PANNEAUX = [
  { texte: '← Salle du Blackjack', x: X(760), z: Z(1225) },
  { texte: 'Salle de la Roulette →', x: X(1440), z: Z(1225) },
  { texte: '▲ Bar & Salon VIP ▲', x: X(1100), z: Z(1130) },
]

// Meubles de décor (non jouables). Les tables jouables sont des machines (registre.js).
export const ACCUEIL = boite({ x: 990, y: 1380, w: 220, h: 55 })
export const BAR = boite({ x: 960, y: 830, w: 280, h: 65 })
export const TABOURETS = [0, 1, 2, 3].map((i) => ({ x: X(1005 + i * 63), z: Z(913) }))
export const COFFRE = boite({ x: 1025, y: 92, w: 150, h: 50 })
export const TABLES_BLACKJACK = [
  // Décalées vers le sud : un couloir libre longe le mur nord de la salle.
  boite({ x: 220, y: 860, w: 170, h: 95 }),
  boite({ x: 540, y: 860, w: 170, h: 95 }),
]
export const TABLES_ROULETTE = [
  // Décalées vers le sud : un couloir libre longe le mur nord de la salle.
  boite({ x: 1480, y: 850, w: 200, h: 100 }),
  boite({ x: 1780, y: 850, w: 200, h: 100 }),
]
export const TABLES_VIP = [
  boite({ x: 820, y: 270, w: 160, h: 95 }),
  boite({ x: 1220, y: 270, w: 160, h: 95 }),
]

// Rangées de machines à sous (4 machines chacune), façade vers le sud.
// Les machines jouables (registre.js) prennent la place d'une machine de décor.
const RANGEES = [
  boite({ x: 670, y: 550, w: 210, h: 52 }),
  boite({ x: 1320, y: 550, w: 210, h: 52 }),
]
export const LARGEUR_MACHINE = (210 - 15) / 4 / PX_PAR_METRE
const PAS_MACHINE = (210 - 15) / 4 / PX_PAR_METRE + 5 / PX_PAR_METRE
export const EMPLACEMENTS_MACHINES = RANGEES.flatMap((r) =>
  [0, 1, 2, 3].map((i) => ({
    x: r.x1 + LARGEUR_MACHINE / 2 + i * PAS_MACHINE,
    z: (r.z1 + r.z2) / 2,
    rotation: 0,
  })),
)
// Emplacements réservés aux machines jouables dans les rangées ouest et est.
export const PLACE_JACKPOT = EMPLACEMENTS_MACHINES[2]
const PLACE_CASSE_SITE = EMPLACEMENTS_MACHINES[5]
export const MACHINES_DECOR = EMPLACEMENTS_MACHINES.filter(
  (m) => m !== PLACE_JACKPOT && m !== PLACE_CASSE_SITE,
)

// Personnages (décor) : hôtesse, croupiers, barman, garde et directrice.
// id : clé de ses répliques (src/data/personnages.js). modele : personnage du kit Kenney
// (voir modeles.js). rotation 0 = tourné vers le sud ; une autre valeur si précisée.
export const PERSONNAGES = [
  // rehausseur : estrade sous ses pieds, pour qu'elle dépasse du comptoir d'accueil
  {
    id: 'claire',
    nom: 'Claire, hôtesse',
    x: 1100,
    y: 1345,
    modele: 'female-b',
    rehausseur: 0.5,
    guide: true, // elle peut emmener le visiteur (Hotesse.jsx) : pas dessinée par Decor.jsx
  },
  // Croupiers : petite estrade pour dépasser de leur table de jeu. Ceux des tables fermées
  // se tiennent au bout de leur table (pas dans le couloir du mur nord).
  { id: 'marc', nom: 'Marc, croupier', x: 455, y: 1030, modele: 'male-c', rehausseur: 0.25 },
  {
    id: 'thomas',
    nom: 'Thomas, croupier',
    x: 192,
    y: 907,
    modele: 'male-e',
    rotation: Math.PI / 2,
    rehausseur: 0.25,
  },
  {
    id: 'lucas',
    nom: 'Lucas, croupier',
    x: 512,
    y: 907,
    modele: 'male-a',
    rotation: Math.PI / 2,
    rehausseur: 0.25,
  },
  { id: 'sofia', nom: 'Sofia, croupière', x: 1675, y: 985, modele: 'female-d', rehausseur: 0.25 },
  {
    id: 'hugo',
    nom: 'Hugo, croupier',
    x: 1452,
    y: 900,
    modele: 'male-b',
    rotation: Math.PI / 2,
    rehausseur: 0.25,
  },
  // rehausseur : comme Claire, pour qu'il dépasse du comptoir du bar
  { id: 'julian', nom: 'Julian, barman', x: 1100, y: 805, modele: 'male-f', rehausseur: 0.5 },
  { id: 'garde', nom: 'Le garde du salon VIP', x: 950, y: 575, modele: 'male-g' },
  { id: 'directrice', nom: 'La directrice du casino', x: 1240, y: 170, modele: 'female-e' },
].map(({ x, y, ...p }) => ({ ...p, x: X(x), z: Z(y), rotation: p.rotation ?? 0 }))
export const RAYON_PERSONNAGE = 0.5

// Petits objets de décor (modèles Kenney) : boissons sur le bar, caisse de l'accueil, plantes,
// canapés du salon VIP.
export const BOISSONS = [
  { modele: 'cocktail', x: -2.2 },
  { modele: 'verreVin', x: -1.3 },
  { modele: 'bouteille', x: 0.4 },
  { modele: 'soda', x: 1.4 },
  { modele: 'cocktail', x: 2.3 },
].map((b) => ({ ...b, z: Z(862) }))
export const CAISSE = { x: X(1160), z: Z(1407), rotation: Math.PI }
export const PLANTES = [
  { x: X(160), z: Z(820) },
  { x: X(160), z: Z(1380) },
  { x: X(2040), z: Z(820) },
  { x: X(2040), z: Z(1380) },
  { x: X(790), z: Z(1660) },
  { x: X(1410), z: Z(1660) },
]
export const CANAPES = [
  { x: X(790), z: Z(400), rotation: Math.PI / 2 },
  { x: X(1410), z: Z(400), rotation: -Math.PI / 2 },
]

// Emplacements des machines jouables (lus par les index.js des machines).
export const PLACES = {
  jackpot: { ...PLACE_JACKPOT },
  'casse-site': { ...PLACE_CASSE_SITE },
  cartes: { ...centre(boite({ x: 360, y: 1030, w: 190, h: 105 })), rotation: 0 },
  roulette: { ...centre(boite({ x: 1560, y: 1010, w: 230, h: 115 })), rotation: 0 },
  roue: { x: 0, z: Z(200), rotation: 0 },
  // Hall d'entrée, côté est, tournée vers le départ : à droite dès l'arrivée, à l'écart de
  // l'accueil et du tapis rouge (on contourne le comptoir par l'ouest comme par l'est).
}

// Obstacles pour les collisions : boîtes et cercles.
export const BOITES = [
  ...MURS,
  ACCUEIL,
  BAR,
  COFFRE,
  ...TABLES_BLACKJACK,
  ...TABLES_ROULETTE,
  ...TABLES_VIP,
  ...RANGEES,
]
export const CERCLES = [
  // Les personnages qui marchent (guide) ne sont pas fixes : voir personnagesMobiles.js.
  ...PERSONNAGES.filter((p) => !p.guide).map(({ x, z }) => ({ x, z, rayon: RAYON_PERSONNAGE })),
  ...PLANTES.map(({ x, z }) => ({ x, z, rayon: 0.4 })),
  ...CANAPES.map(({ x, z }) => ({ x, z, rayon: 0.9 })),
]

// Départ : à la porte d'entrée, face au nord.
export const DEPART_PLAN = { x: X(1100), z: Z(1580), cap: Math.PI }
// Porte dorée du mur sud, derrière le départ : elle ramène dans le wagon-musée de la navette.
export const PORTE_MUSEE = { id: 'porte-musee', x: X(1100), z: Z(1710), largeur: 1.8 }
