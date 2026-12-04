// Collisions de l'arrivée en navette (quai et wagon) : fonctions pures.
// Les zones marchables sont des rectangles { x1, x2, z1, z2 } où le CENTRE du visiteur peut
// aller (le rayon du visiteur y est déjà retiré) ; les obstacles sont des cercles { x, z, r }.

/** Point le plus proche de (x, z) dans un rectangle. */
function dansLeRectangle(x, z, { x1, x2, z1, z2 }) {
  return { x: Math.min(x2, Math.max(x1, x)), z: Math.min(z2, Math.max(z1, z)) }
}

/** Ramène (x, z) dans la zone marchable la plus proche (s'il en est sorti). */
export function dansLesZones(x, z, zones) {
  let meilleur = null
  let distance = Infinity
  for (const zone of zones) {
    const p = dansLeRectangle(x, z, zone)
    const d = Math.hypot(p.x - x, p.z - z)
    if (d === 0) return p
    if (d < distance) {
      meilleur = p
      distance = d
    }
  }
  return meilleur ?? { x, z }
}

/** Repousse le visiteur (rayon) hors d'un obstacle rond : il glisse le long. */
function horsDuCercle(p, rayon, o) {
  const d = Math.hypot(p.x - o.x, p.z - o.z)
  const min = o.r + rayon
  if (d >= min || d === 0) return p
  return { x: o.x + ((p.x - o.x) / d) * min, z: o.z + ((p.z - o.z) / d) * min }
}

/**
 * Position corrigée : dans les zones marchables, hors des obstacles. Un obstacle peut
 * repousser le visiteur hors de sa zone (vitrine ou chariot contre une paroi) : on l'y
 * ramène à la fin, les murs passent avant (frôler un obstacle ne fait rien traverser).
 */
export function corriger(x, z, { zones, obstacles = [], rayon }) {
  let p = dansLesZones(x, z, zones)
  for (const o of obstacles) p = horsDuCercle(p, rayon, o)
  return dansLesZones(p.x, p.z, zones)
}
