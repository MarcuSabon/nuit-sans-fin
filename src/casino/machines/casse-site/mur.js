// Logique du casse-briques (fonctions pures + sauvegarde) : les murs, les balles, les dégâts,
// les capsules de bonus et de malus.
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

// Dispositions des murs : une chaîne par ligne, un caractère par colonne.
//   o plaque simple · R renforcée (2 coups) · X explosive · . vide
//   l m v c : plaque simple qui libère une capsule (large, multi, lente, courte)
const DISPOSITIONS = [
  ['RRRRRR', 'oloomo', 'oXooXo', 'oovcoo'],
  ['..RR..', '.oXXo.', 'olRRmo', 'RvoocR'],
  ['RoRoRo', 'oRoRoR', 'XloomX', 'o.cv.o'],
]
export const NOMBRE_NIVEAUX = DISPOSITIONS.length

const CAPSULES_PAR_LETTRE = { l: 'large', m: 'multi', v: 'lente', c: 'courte' }
const TYPES_PAR_LETTRE = { R: 'renforcee', X: 'explosive' }

function construirePlaques(disposition) {
  const plaques = []
  disposition.forEach((rangee, ligne) => {
    Array.from(rangee).forEach((lettre, colonne) => {
      if (lettre === '.') return
      const type = TYPES_PAR_LETTRE[lettre] ?? 'simple'
      plaques.push({
        id: `l${ligne + 1}c${colonne + 1}`,
        ligne,
        colonne,
        type,
        capsule: CAPSULES_PAR_LETTRE[lettre] ?? null,
        solidite: type === 'renforcee' ? 2 : 1,
        x: (LARGEUR - LARGEUR_MUR) / 2 + colonne * (LARGEUR_MUR / COLONNES),
        y: 24 + ligne * (HAUTEUR_MUR / LIGNES),
        largeur: LARGEUR_MUR / COLONNES,
        hauteur: HAUTEUR_MUR / LIGNES,
      })
    })
  })
  return plaques
}

const NIVEAUX = DISPOSITIONS.map(construirePlaques)
const PAR_ID = NIVEAUX.map((plaques) => new Map(plaques.map((plaque) => [plaque.id, plaque])))

const numeroValide = (niveau) =>
  Number.isInteger(niveau) && niveau >= 0 && niveau < NOMBRE_NIVEAUX ? niveau : 0
export const plaquesDuNiveau = (niveau) => NIVEAUX[numeroValide(niveau)]
export const niveauSuivant = (niveau) => (numeroValide(niveau) + 1) % NOMBRE_NIVEAUX

// degats : { [id]: nombre de coups reçus }. Une plaque est cassée quand degats ≥ solidite.
function estCasseeDans(parId, degats, id) {
  const plaque = parId.get(id)
  return !plaque || (degats[id] ?? 0) >= plaque.solidite
}
export const estCassee = (niveau, degats, id) =>
  estCasseeDans(PAR_ID[numeroValide(niveau)], degats, id)
export const estFissuree = (niveau, degats, id) =>
  !estCassee(niveau, degats, id) && (degats[id] ?? 0) > 0
export const compterCassees = (niveau, degats) =>
  plaquesDuNiveau(niveau).filter(({ id }) => estCassee(niveau, degats, id)).length
export const murComplet = (niveau, degats) =>
  compterCassees(niveau, degats) === plaquesDuNiveau(niveau).length

function voisines(plaques, { id, ligne, colonne }) {
  return plaques.filter(
    (autre) =>
      autre.id !== id &&
      Math.abs(autre.ligne - ligne) <= 1 &&
      Math.abs(autre.colonne - colonne) <= 1,
  )
}

// Un coup sur une plaque. Une plaque explosive qui casse donne un coup à chacune de ses
// voisines ; si l'une d'elles est explosive et casse à son tour, elle explose aussi
// (réaction en chaîne).
// Renvoie { degats, cassees, explosions } : de nouveaux dégâts (ceux reçus ne sont pas
// modifiés), les plaques cassées par ce coup et le nombre d'explosions.
export function toucher(niveau, degats, id) {
  const plaques = plaquesDuNiveau(niveau)
  const parId = PAR_ID[numeroValide(niveau)]
  if (estCasseeDans(parId, degats, id)) return { degats, cassees: [], explosions: 0 }

  const suivants = { ...degats }
  const cassees = []
  let explosions = 0
  const file = [parId.get(id)]
  while (file.length) {
    const plaque = file.shift()
    if (estCasseeDans(parId, suivants, plaque.id)) continue
    suivants[plaque.id] = (suivants[plaque.id] ?? 0) + 1
    if (!estCasseeDans(parId, suivants, plaque.id)) continue
    cassees.push(plaque)
    if (plaque.type === 'explosive') {
      explosions += 1
      file.push(...voisines(plaques, plaque))
    }
  }
  return { degats: suivants, cassees, explosions }
}

// La balle accélère à chaque plaque cassée : de ×1 à ×1,5.
export const vitesse = (nombreCassees) => 1 + Math.min(nombreCassees, 20) * 0.025

// Capsules : elles tombent de certaines plaques et agissent si la raquette les attrape.
export const CAPSULES = {
  large: { bonus: true, symbole: '↔', duree: 12 },
  multi: { bonus: true, symbole: '●●', duree: 0 },
  lente: { bonus: true, symbole: '≈', duree: 10 },
  courte: { bonus: false, symbole: '><', duree: 8 },
}
export const CAPSULE = { largeur: 30, hauteur: 14, chute: 95 }
export const RALENTI = 0.65

export function capsuleDe(plaque) {
  return {
    type: plaque.capsule,
    x: plaque.x + plaque.largeur / 2,
    y: plaque.y + plaque.hauteur / 2,
  }
}

// Fait tomber une capsule. Renvoie 'attrapee', 'perdue' ou null.
export function avancerCapsule(capsule, secondes, raquette, largeurRaquette) {
  capsule.y += CAPSULE.chute * secondes
  const bas = capsule.y + CAPSULE.hauteur / 2
  if (
    bas >= RAQUETTE.y &&
    capsule.y - CAPSULE.hauteur / 2 <= RAQUETTE.y + RAQUETTE.hauteur &&
    Math.abs(capsule.x - raquette) <= (largeurRaquette + CAPSULE.largeur) / 2
  ) {
    return 'attrapee'
  }
  return capsule.y - CAPSULE.hauteur / 2 > HAUTEUR ? 'perdue' : null
}

// Largeur de la raquette selon les effets en cours (secondes restantes par effet).
export function largeurRaquette(effets) {
  if (effets.large > 0) return RAQUETTE.largeur * 1.5
  if (effets.courte > 0) return RAQUETTE.largeur * 0.65
  return RAQUETTE.largeur
}

// Deux balles de plus, parties de la première dans d'autres directions.
export function multiplierBalles(balles) {
  const [modele] = balles
  if (!modele) return balles
  const montee = -Math.max(Math.abs(modele.vy), VITESSE_Y * 0.8)
  return [
    ...balles,
    { x: modele.x, y: modele.y, vx: -modele.vx || VITESSE_X / 2, vy: montee },
    { x: modele.x, y: modele.y, vx: modele.vx * 0.3 + VITESSE_X / 3, vy: montee },
  ]
}

// Sauvegarde du mur en cours (localStorage, comme le reste de la progression).
// Une sauvegarde sans niveau (version précédente) reprend au niveau 1, dont les plaques ont les
// mêmes identifiants.
const CLE = 'casino-inventions:casse-site:v2'

export function lireMur() {
  const donnees = lireJSON(CLE, null)
  const invention = typeof donnees?.invention === 'string' ? donnees.invention : null
  const niveau = numeroValide(donnees?.niveau)
  const degats = {}
  if (donnees?.degats && typeof donnees.degats === 'object') {
    for (const { id, solidite } of plaquesDuNiveau(niveau)) {
      const coups = donnees.degats[id]
      if (Number.isInteger(coups) && coups > 0) degats[id] = Math.min(coups, solidite)
    }
  }
  return { invention, niveau, degats }
}

export function sauvegarderMur(mur) {
  ecrireJSON(CLE, mur)
}

export function bornerRaquette(x, largeur = RAQUETTE.largeur) {
  const demiLargeur = largeur / 2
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

// Fait avancer une balle. Renvoie { plaque: id touché ou null, raquette: true si rebond }.
export function avancerBalle(balle, secondes, raquette, plaques, estIntacte, options = {}) {
  const { facteur = 1, largeur = RAQUETTE.largeur } = options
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
    Math.abs(balle.x - raquette) <= largeur / 2 + RAYON
  ) {
    const impact = Math.max(-1, Math.min(1, (balle.x - raquette) / (largeur / 2)))
    balle.y = RAQUETTE.y - RAYON
    balle.vx = impact * VITESSE_X * facteur
    balle.vy = -VITESSE_Y * facteur
    return { plaque: null, raquette: true }
  }

  const plaque = plaques.find(
    ({ id, x, y, largeur: l, hauteur: h }) =>
      estIntacte(id) &&
      balle.x + RAYON > x &&
      balle.x - RAYON < x + l &&
      balle.y + RAYON > y &&
      balle.y - RAYON < y + h,
  )
  if (!plaque) return { plaque: null, raquette: false }

  if (precedentX + RAYON <= plaque.x || precedentX - RAYON >= plaque.x + plaque.largeur) {
    balle.vx *= -1
  } else {
    balle.vy *= -1
  }
  balle.x = precedentX
  balle.y = precedentY
  return { plaque: plaque.id, raquette: false }
}
