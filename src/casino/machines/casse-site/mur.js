// Logique du casse-briques (fonctions pures + sauvegarde) : le mur, la balle, les dégâts.
import { ecrireJSON, lireJSON } from '../../../lib/stockageLocal'

export const LARGEUR = 480
export const HAUTEUR = 320
export const RAQUETTE = { largeur: 86, hauteur: 10, y: 294 }
export const RAYON = 6
export const VIES = 3
export const GAIN_MUR = 3

const COLONNES = 6
const LIGNES = 4
const LARGEUR_MUR = 432
const HAUTEUR_MUR = 152
const VITESSE_X = 205
const VITESSE_Y = 245

// La rangée du haut est renforcée (2 coups) ; deux plaques explosives fissurent leurs voisines.
const EXPLOSIVES = new Set(['l3c2', 'l3c5'])

function typeDePlaque(id, ligne) {
  if (EXPLOSIVES.has(id)) return 'explosive'
  return ligne === 0 ? 'renforcee' : 'simple'
}

const PRECISIONS = { renforcee: ' (renforcée)', explosive: ' (explosive)', simple: '' }

export const PLAQUES = Array.from({ length: COLONNES * LIGNES }, (_, index) => {
  const ligne = Math.floor(index / COLONNES)
  const colonne = index % COLONNES
  const id = `l${ligne + 1}c${colonne + 1}`
  const type = typeDePlaque(id, ligne)
  return {
    id,
    ligne,
    colonne,
    type,
    solidite: type === 'renforcee' ? 2 : 1,
    libelle: `Ligne ${ligne + 1}, colonne ${colonne + 1}${PRECISIONS[type]}`,
    x: (LARGEUR - LARGEUR_MUR) / 2 + colonne * (LARGEUR_MUR / COLONNES),
    y: 24 + ligne * (HAUTEUR_MUR / LIGNES),
    largeur: LARGEUR_MUR / COLONNES,
    hauteur: HAUTEUR_MUR / LIGNES,
  }
})

const PAR_ID = new Map(PLAQUES.map((plaque) => [plaque.id, plaque]))

// degats : { [id]: nombre de coups reçus }. Une plaque est cassée quand degats ≥ solidite.
export const estCassee = (degats, id) => (degats[id] ?? 0) >= PAR_ID.get(id).solidite
export const estFissuree = (degats, id) => !estCassee(degats, id) && (degats[id] ?? 0) > 0
export const compterCassees = (degats) => PLAQUES.filter(({ id }) => estCassee(degats, id)).length

function voisines({ id, ligne, colonne }) {
  return PLAQUES.filter(
    (autre) =>
      autre.id !== id &&
      Math.abs(autre.ligne - ligne) <= 1 &&
      Math.abs(autre.colonne - colonne) <= 1,
  )
}

// Un coup sur une plaque. Une plaque explosive donne aussi un coup à chacune de ses voisines.
// Renvoie de nouveaux dégâts (ne modifie pas ceux reçus).
export function toucher(degats, id) {
  const plaque = PAR_ID.get(id)
  if (!plaque || estCassee(degats, id)) return degats
  const suivants = { ...degats }
  const cibles = plaque.type === 'explosive' ? [plaque, ...voisines(plaque)] : [plaque]
  for (const cible of cibles) {
    if (!estCassee(suivants, cible.id)) suivants[cible.id] = (suivants[cible.id] ?? 0) + 1
  }
  return suivants
}

// La balle accélère à chaque plaque cassée : de ×1 à ×1,5.
export const vitesse = (nombreCassees) => 1 + Math.min(nombreCassees, 20) * 0.025

// Sauvegarde du mur en cours (localStorage, comme le reste de la progression).
const CLE = 'casino-inventions:casse-site:v2'

export function lireMur() {
  const donnees = lireJSON(CLE, null)
  const invention = typeof donnees?.invention === 'string' ? donnees.invention : null
  const degats = {}
  if (donnees?.degats && typeof donnees.degats === 'object') {
    for (const { id, solidite } of PLAQUES) {
      const coups = donnees.degats[id]
      if (Number.isInteger(coups) && coups > 0) degats[id] = Math.min(coups, solidite)
    }
  }
  return { invention, degats }
}

export function sauvegarderMur(mur) {
  ecrireJSON(CLE, mur)
}

export function bornerRaquette(x) {
  const demiLargeur = RAQUETTE.largeur / 2
  return Math.max(demiLargeur, Math.min(LARGEUR - demiLargeur, x))
}

export function balleAuDepart(raquette, facteur = 1) {
  return {
    x: raquette,
    y: RAQUETTE.y - RAYON,
    vx: (VITESSE_X / 2) * facteur,
    vy: -VITESSE_Y * facteur,
  }
}

export function avancerBalle(balle, secondes, raquette, degats, facteur = 1) {
  const precedentX = balle.x
  const precedentY = balle.y
  balle.x += balle.vx * secondes
  balle.y += balle.vy * secondes

  if (balle.x < RAYON || balle.x > LARGEUR - RAYON) {
    balle.x = Math.max(RAYON, Math.min(LARGEUR - RAYON, balle.x))
    balle.vx *= -1
  }
  if (balle.y < RAYON) {
    balle.y = RAYON
    balle.vy = Math.abs(balle.vy)
  }
  if (
    balle.vy > 0 &&
    precedentY + RAYON <= RAQUETTE.y &&
    balle.y + RAYON >= RAQUETTE.y &&
    Math.abs(balle.x - raquette) <= RAQUETTE.largeur / 2 + RAYON
  ) {
    const impact = (balle.x - raquette) / (RAQUETTE.largeur / 2)
    balle.y = RAQUETTE.y - RAYON
    balle.vx = impact * VITESSE_X * facteur
    balle.vy = -VITESSE_Y * facteur
  }

  const plaque = PLAQUES.find(
    ({ id, x, y, largeur, hauteur }) =>
      !estCassee(degats, id) &&
      balle.x + RAYON > x &&
      balle.x - RAYON < x + largeur &&
      balle.y + RAYON > y &&
      balle.y - RAYON < y + hauteur,
  )
  if (!plaque) return null

  if (precedentX + RAYON <= plaque.x || precedentX - RAYON >= plaque.x + plaque.largeur) {
    balle.vx *= -1
  } else {
    balle.vy *= -1
  }
  balle.x = precedentX
  balle.y = precedentY
  return plaque.id
}
