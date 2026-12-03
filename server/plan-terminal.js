import {
  DEPART_PLAN,
  ENCEINTE,
  MURS,
  PERSONNAGES,
  PLACES,
  TAPIS_ROUGE,
  ZONES,
  zoneA,
} from '../src/casino/plan.js'

const LARGEUR = 61
const HAUTEUR = 15
const MACHINES = {
  jackpot: ['J', 'Jackpot des époques'],
  cartes: ['C', 'Cartes · Plus tôt ou plus tard ?'],
  roulette: ['R', 'Roulette du temps'],
  roue: ['F', 'Roue de la fortune'],
}

function grille(x, z) {
  return [
    Math.round(((x - ENCEINTE.x1) / (ENCEINTE.x2 - ENCEINTE.x1)) * (LARGEUR - 1)),
    Math.round(((z - ENCEINTE.z1) / (ENCEINTE.z2 - ENCEINTE.z1)) * (HAUTEUR - 1)),
  ]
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
    if (carte[y][x] !== '@') carte[y][x] = MACHINES[id][0]
  }
  if (!zone) {
    const [x, y] = grille(DEPART_PLAN.x, DEPART_PLAN.z)
    carte[y][x] = '@'
  }
  return carte.map((ligne) => ligne.join(''))
}

export function contenuPalais(zone) {
  const machines = Object.entries(PLACES)
    .filter(([, place]) => zoneA(place.x, place.z) === zone?.nom)
    .map(([id]) => MACHINES[id].join(' · '))
  const personnages = PERSONNAGES.filter(({ x, z }) => zoneA(x, z) === zone?.nom)
  return [
    'NORD / SALON VIP',
    ...dessinerPalais(zone),
    'SUD / ENTRÉE',
    '@ Vous êtes ici   : Tapis rouge   # Mur',
    'J Jackpot   C Cartes   R Roulette   F Roue de la fortune',
    ...(zone ? ['', ...machines, ...personnages.map(({ nom }) => nom)] : []),
    '',
    'Visiter une salle',
    ...ZONES.map(({ id, nom }, i) => `${i + 1}  ${nom}   /palais/${id}`),
    '',
    'Plan : /palais   Catalogue : /inventions   Mur : /souvenirs',
  ]
}
