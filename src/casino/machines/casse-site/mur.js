export const LARGEUR = 480
export const HAUTEUR = 320
export const RAQUETTE = { largeur: 86, hauteur: 10, y: 294 }
export const RAYON = 6
export const VIES = 3

const COLONNES = 6
const LIGNES = 4
const LARGEUR_MUR = 432
const HAUTEUR_MUR = 152

export const PLAQUES = Array.from({ length: COLONNES * LIGNES }, (_, index) => {
  const ligne = Math.floor(index / COLONNES)
  const colonne = index % COLONNES
  return {
    id: `l${ligne + 1}c${colonne + 1}`,
    libelle: `Ligne ${ligne + 1}, colonne ${colonne + 1}`,
    x: (LARGEUR - LARGEUR_MUR) / 2 + colonne * (LARGEUR_MUR / COLONNES),
    y: 24 + ligne * (HAUTEUR_MUR / LIGNES),
    largeur: LARGEUR_MUR / COLONNES,
    hauteur: HAUTEUR_MUR / LIGNES,
  }
})

const COOKIE = 'casse_site_beton_respirant_v1'
const DUREE_COOKIE = 365 * 24 * 60 * 60

export function lirePlaquesCassees() {
  const entree = document.cookie.split(/;\s*/).find((valeur) => valeur.startsWith(`${COOKIE}=`))
  const ids = new Set(entree?.slice(COOKIE.length + 1).split('.'))
  return new Set(PLAQUES.filter(({ id }) => ids.has(id)).map(({ id }) => id))
}

export function sauvegarderPlaquesCassees(cassees) {
  const duree = cassees.size ? DUREE_COOKIE : 0
  const securise = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${COOKIE}=${[...cassees].join('.')}; Max-Age=${duree}; Path=/; SameSite=Lax${securise}`
  const sauvegardees = lirePlaquesCassees()
  return sauvegardees.size === cassees.size && [...cassees].every((id) => sauvegardees.has(id))
}

export function bornerRaquette(x) {
  const demiLargeur = RAQUETTE.largeur / 2
  return Math.max(demiLargeur, Math.min(LARGEUR - demiLargeur, x))
}

export function balleAuDepart(raquette) {
  return { x: raquette, y: RAQUETTE.y - RAYON, vx: 118, vy: -245 }
}

export function avancerBalle(balle, secondes, raquette, cassees) {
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
    balle.vx = impact * 205
    balle.vy = -245
  }

  const plaque = PLAQUES.find(
    ({ id, x, y, largeur, hauteur }) =>
      !cassees.has(id) &&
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
