import {
  ACCUEIL,
  BAR,
  COFFRE,
  DEPART_PLAN,
  ENCEINTE,
  MURS,
  PERSONNAGES,
  PLACES,
  TAPIS_ROUGE,
  TABLES_BLACKJACK,
  TABLES_ROULETTE,
  TABLES_VIP,
  ZONES,
  zoneA,
} from '../src/casino/plan.js'

const LARGEUR = 69
const HAUTEUR = 19
const ENSEIGNES = {
  accueil: 'HALL',
  blackjack: 'BLACKJACK',
  roulette: 'ROULETTE',
  bar: 'BAR LOUNGE',
  vip: 'SALON VIP',
}

export const VUES_SALLES = {
  accueil: [
    '             +----------------------+',
    '    (o)      |      RÉCEPTION       |      (o)',
    '   /| |\\     |    Claire, hôtesse   |     /| |\\',
    '             +----------------------+',
    '        BLACKJACK  <-  TAPIS ROUGE  ->  ROULETTE',
  ],
  blackjack: [
    '            +---------------------------+',
    '            |      [A] [K]   [ ? ]      |',
    '            |   o     TAPIS VERT     o  |',
    '             \\_________________________/',
    '                Plus tôt ou plus tard ?',
  ],
  roulette: [
    '             .-------[0] [32]-------.',
    '          .-´ [15]       o       [26] `-.',
    '          |------- ROULETTE DU TEMPS ----|',
    '          `-.       [19] [4]          .-´',
    '              `---------------------´',
  ],
  bar: [
    '       +------------------+        +------------------+',
    '       |      JACKPOT     |        |    BAR LOUNGE     |',
    '       |     [7][7][7]    |        |    |_| |_| |_|    |',
    '       +------------------+        +------------------+',
    '                                        o   o   o   o',
  ],
  vip: [
    '          ROUE DE LA FORTUNE           COFFRE-FORT',
    '                 v                   +--------------+',
    '            .----+----.              |   ,----.     |',
    '           /  \\  |  /  \\             |   | () |     |',
    '          |-----(*)-----|            |   `----´     |',
    '           \\  /  |  \\  /             +--------------+',
    '            `----+----´              TABLES VIP  o o',
  ],
}
export const MACHINES = {
  jackpot: ['J', 'Jackpot des époques'],
  cartes: ['C', 'Cartes · Plus tôt ou plus tard ?'],
  roulette: ['R', 'Roulette du temps'],
  roue: ['F', 'Roue de la fortune'],
  navette: ['N', 'Navette sous la Manche'],
}

function grille(x, z) {
  return [
    Math.round(((x - ENCEINTE.x1) / (ENCEINTE.x2 - ENCEINTE.x1)) * (LARGEUR - 1)),
    Math.round(((z - ENCEINTE.z1) / (ENCEINTE.z2 - ENCEINTE.z1)) * (HAUTEUR - 1)),
  ]
}

function poserEnseigne(carte, zone) {
  const texte = ENSEIGNES[zone.id]
  const [gauche, haut] = grille(zone.x1, zone.z1)
  const [droite, bas] = grille(zone.x2, zone.z2)
  for (let y = haut + 1; y < bas; y++) {
    const ligne = carte[y]
    for (let x = gauche + 1; x + texte.length <= droite; x++) {
      if (!ligne.slice(x - 1, x + texte.length + 1).every((caseCarte) => caseCarte === ' '))
        continue
      ligne.splice(x, texte.length, ...texte)
      return
    }
  }
}

export function dessinerPalais(zone) {
  const carte = Array.from({ length: HAUTEUR }, () => Array(LARGEUR).fill(' '))
  for (const mur of MURS) {
    const [gauche, haut] = grille(mur.x1, mur.z1)
    const [droite, bas] = grille(mur.x2, mur.z2)
    for (let y = haut; y <= bas; y++) {
      for (let x = gauche; x <= droite; x++) carte[y][x] = '#'
    }
  }
  for (let i = 1; i < TAPIS_ROUGE.length; i++) {
    const [x, y] = grille(TAPIS_ROUGE[i - 1].x, TAPIS_ROUGE[i - 1].z)
    const [arriveeX, arriveeY] = grille(TAPIS_ROUGE[i].x, TAPIS_ROUGE[i].z)
    const pas = Math.max(1, Math.abs(arriveeX - x), Math.abs(arriveeY - y))
    for (let n = 0; n <= pas; n++) {
      const ligne = carte[Math.round(y + ((arriveeY - y) * n) / pas)]
      const colonne = Math.round(x + ((arriveeX - x) * n) / pas)
      if (ligne[colonne] === ' ') ligne[colonne] = ':'
    }
  }
  for (const [i, salle] of ZONES.entries()) {
    const [x, y] = grille((salle.x1 + salle.x2) / 2, (salle.z1 + salle.z2) / 2)
    carte[y][x] = salle === zone ? '@' : String(i + 1)
  }
  for (const [id, place] of Object.entries(PLACES)) {
    const [x, y] = grille(place.x, place.z)
    if (carte[y][x] !== '@') carte[y][x] = MACHINES[id]?.[0] ?? '?'
  }
  if (!zone) {
    const [x, y] = grille(DEPART_PLAN.x, DEPART_PLAN.z)
    carte[y][x] = '@'
  }
  for (const salle of ZONES) poserEnseigne(carte, salle)
  for (const meuble of [
    ACCUEIL,
    BAR,
    COFFRE,
    ...TABLES_BLACKJACK,
    ...TABLES_ROULETTE,
    ...TABLES_VIP,
  ]) {
    const [x, y] = grille((meuble.x1 + meuble.x2) / 2, (meuble.z1 + meuble.z2) / 2)
    if (carte[y][x] === ' ') carte[y][x] = '+'
  }
  for (const personnage of PERSONNAGES) {
    const [x, y] = grille(personnage.x, personnage.z)
    if (carte[y][x] === ' ') carte[y][x] = 'o'
  }
  return carte.map((ligne) => ligne.join(''))
}

export function contenuPalais(zone) {
  const machines = Object.entries(PLACES)
    .filter(([id, place]) => MACHINES[id] && zoneA(place.x, place.z) === zone?.nom)
    .map(([id]) => `${MACHINES[id].join(' · ')}  /jeux/${id}`)
  const personnages = PERSONNAGES.filter(({ x, z }) => zoneA(x, z) === zone?.nom)
  return [
    'NORD / SALON VIP',
    ...dessinerPalais(zone),
    'SUD / ENTRÉE',
    '@ Vous êtes ici   : Tapis rouge   # Mur   + Meuble   o Personnage',
    'J Jackpot   C Cartes   R Roulette   F Roue de la fortune',
    'N Navette sous la Manche',
    ...(zone ? ['', ...machines, ...personnages.map(({ nom }) => nom)] : []),
    '',
    'Visiter une salle',
    ...ZONES.map(({ id, nom }, i) => `${i + 1}  ${nom}   /palais/${id}`),
    '',
    'Plan : /palais   Catalogue : /inventions   Mur : /souvenirs',
  ]
}
