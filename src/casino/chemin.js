// Calcul d'un chemin praticable dans le casino (A* sur une grille), qui évite murs, meubles,
// tables, personnages et machines. Sert au guidage : l'hôtesse emmène le visiteur à une machine.
// Fonctions pures, calculées à la demande (une grille de quelques milliers de cases).
import { MACHINES } from './machines/registre'
import { BOITES, CERCLES, ENCEINTE } from './plan'

const PAS = 0.5 // taille d'une case, en mètres
const MARGE = 0.55 // distance minimale aux obstacles (largeur d'une personne)
const RAYON_MACHINE = 1

const colonnes = Math.ceil((ENCEINTE.x2 - ENCEINTE.x1) / PAS)
const lignes = Math.ceil((ENCEINTE.z2 - ENCEINTE.z1) / PAS)
const versX = (i) => ENCEINTE.x1 + (i + 0.5) * PAS
const versZ = (j) => ENCEINTE.z1 + (j + 0.5) * PAS
const colonne = (x) => Math.min(colonnes - 1, Math.max(0, Math.floor((x - ENCEINTE.x1) / PAS)))
const ligne = (z) => Math.min(lignes - 1, Math.max(0, Math.floor((z - ENCEINTE.z1) / PAS)))

/**
 * Grille des cases bloquées. Murs, meubles, personnages fixes et machines ne bougent pas :
 * elle est calculée une seule fois, au premier chemin demandé.
 */
let grilleCalculee = null
function grille() {
  if (grilleCalculee) return grilleCalculee
  const bloquee = new Uint8Array(colonnes * lignes)
  const cercles = [
    ...CERCLES,
    ...MACHINES.map(({ position, emprise = RAYON_MACHINE }) => ({
      x: position[0],
      z: position[2],
      rayon: emprise,
    })),
  ]
  for (let j = 0; j < lignes; j++) {
    for (let i = 0; i < colonnes; i++) {
      const x = versX(i)
      const z = versZ(j)
      const dansBoite = BOITES.some(
        (b) => x > b.x1 - MARGE && x < b.x2 + MARGE && z > b.z1 - MARGE && z < b.z2 + MARGE,
      )
      const dansCercle = cercles.some((c) => Math.hypot(x - c.x, z - c.z) < c.rayon + MARGE)
      if (dansBoite || dansCercle) bloquee[j * colonnes + i] = 1
    }
  }
  grilleCalculee = bloquee
  return bloquee
}

/** File de priorité (tas binaire) : la case la moins chère sort en premier, en O(log n). */
function creerTas() {
  const cles = []
  const priorites = []
  const echanger = (a, b) => {
    ;[cles[a], cles[b]] = [cles[b], cles[a]]
    ;[priorites[a], priorites[b]] = [priorites[b], priorites[a]]
  }
  return {
    get taille() {
      return cles.length
    },
    ajouter(cle, priorite) {
      cles.push(cle)
      priorites.push(priorite)
      let i = cles.length - 1
      while (i > 0) {
        const parent = (i - 1) >> 1
        if (priorites[parent] <= priorites[i]) break
        echanger(i, parent)
        i = parent
      }
    },
    retirer() {
      const premiere = cles[0]
      const derniere = cles.length - 1
      echanger(0, derniere)
      cles.pop()
      priorites.pop()
      let i = 0
      for (;;) {
        const g = 2 * i + 1
        const d = g + 1
        let min = i
        if (g < cles.length && priorites[g] < priorites[min]) min = g
        if (d < cles.length && priorites[d] < priorites[min]) min = d
        if (min === i) break
        echanger(i, min)
        i = min
      }
      return premiere
    },
  }
}

/** Case libre la plus proche (le départ ou l'arrivée peuvent tomber contre un obstacle). */
function caseLibre(bloquee, i, j) {
  for (let r = 0; r < 6; r++) {
    for (let dj = -r; dj <= r; dj++) {
      for (let di = -r; di <= r; di++) {
        const a = i + di
        const b = j + dj
        if (a >= 0 && b >= 0 && a < colonnes && b < lignes && !bloquee[b * colonnes + a]) {
          return [a, b]
        }
      }
    }
  }
  return [i, j]
}

/** Vrai si on peut aller en ligne droite de a à b sans traverser de case bloquée. */
function aVue(bloquee, a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (PAS / 2))
  for (let k = 1; k < n; k++) {
    const x = a.x + ((b.x - a.x) * k) / n
    const z = a.z + ((b.z - a.z) * k) / n
    if (bloquee[ligne(z) * colonnes + colonne(x)]) return false
  }
  return true
}

/**
 * Chemin de `depart` à `arrivee` ({ x, z }) : liste de points, lissée (lignes droites tant que
 * possible). Quelques millisecondes : la grille est en cache et la file est un tas.
 */
export function trouverChemin(depart, arrivee) {
  const bloquee = grille()
  const [i0, j0] = caseLibre(bloquee, colonne(depart.x), ligne(depart.z))
  const [i1, j1] = caseLibre(bloquee, colonne(arrivee.x), ligne(arrivee.z))
  const debut = j0 * colonnes + i0
  const fin = j1 * colonnes + i1

  // A* sur 8 voisins, heuristique = distance à vol d'oiseau, file de priorité en tas.
  const cout = new Float32Array(colonnes * lignes).fill(Infinity)
  const parent = new Int32Array(colonnes * lignes).fill(-1)
  const ferme = new Uint8Array(colonnes * lignes)
  const ouverts = creerTas()
  const estimation = (k) => Math.hypot((k % colonnes) - i1, Math.floor(k / colonnes) - j1)
  cout[debut] = 0
  ouverts.ajouter(debut, estimation(debut))

  while (ouverts.taille) {
    const k = ouverts.retirer()
    if (k === fin) break
    if (ferme[k]) continue // déjà traitée (entrée périmée du tas)
    ferme[k] = 1
    const i = k % colonnes
    const j = Math.floor(k / colonnes)
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue
        const a = i + di
        const b = j + dj
        if (a < 0 || b < 0 || a >= colonnes || b >= lignes) continue
        const v = b * colonnes + a
        if (bloquee[v] || ferme[v]) continue
        // Pas de coin coupé en diagonale contre un obstacle.
        if (di && dj && (bloquee[j * colonnes + a] || bloquee[b * colonnes + i])) continue
        const c = cout[k] + (di && dj ? Math.SQRT2 : 1)
        if (c < cout[v]) {
          cout[v] = c
          parent[v] = k
          ouverts.ajouter(v, c + estimation(v))
        }
      }
    }
  }
  if (parent[fin] === -1 && fin !== debut) return [depart, arrivee] // pas de chemin : tout droit

  const cases = []
  for (let k = fin; k !== -1; k = parent[k]) {
    cases.unshift({ x: versX(k % colonnes), z: versZ(Math.floor(k / colonnes)) })
  }
  const points = [depart, ...cases.slice(1, -1), arrivee]

  // Lissage : on saute les points intermédiaires tant qu'on voit plus loin.
  const lisse = [points[0]]
  let courant = 0
  while (courant < points.length - 1) {
    let suivant = points.length - 1
    while (suivant > courant + 1 && !aVue(bloquee, points[courant], points[suivant])) suivant--
    lisse.push(points[suivant])
    courant = suivant
  }
  return lisse
}

/** Longueur totale d'un chemin. */
export const longueur = (chemin) =>
  chemin.slice(1).reduce((s, p, k) => s + Math.hypot(p.x - chemin[k].x, p.z - chemin[k].z), 0)

/** Point situé à la distance d le long du chemin, et direction (angle) du segment. */
export function pointA(chemin, d) {
  let reste = d
  for (let k = 1; k < chemin.length; k++) {
    const a = chemin[k - 1]
    const b = chemin[k]
    const l = Math.hypot(b.x - a.x, b.z - a.z)
    const cap = Math.atan2(b.x - a.x, b.z - a.z)
    if (reste <= l || k === chemin.length - 1) {
      const t = l ? Math.min(1, reste / l) : 1
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, cap }
    }
    reste -= l
  }
  return { ...chemin[0], cap: 0 }
}
