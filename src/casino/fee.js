// Fonctions pures de placement et de visée de Mémo, la fée mur-de-briques (sans React ni three.js).

const PORTEE_FEE = 3.2 // portée d'interaction avec la fée en vol stationnaire
const CHAMP_FEE = Math.cos((28 * Math.PI) / 180) // cône serré : il faut vraiment la regarder

/**
 * Position cible de la fée devant le visiteur :
 * - appelée (`appelee: true`) : droit devant le viseur, à 1,75 m, prête pour la discussion ;
 * - en suivi normal : bien calée sur le côté droit (1,85 m devant, 1,55 m à droite) pour
 *   laisser tout le centre de l'écran libre.
 */
export function cibleFee(x, z, cap, appelee = false) {
  const distance = appelee ? 1.75 : 1.85
  const decalageDroite = appelee ? 0 : 1.55
  // Devant = (sin cap, cos cap) ; à droite = (-cos cap, sin cap).
  return {
    x: x + Math.sin(cap) * distance - Math.cos(cap) * decalageDroite,
    y: appelee ? 1.55 : 1.82,
    z: z + Math.cos(cap) * distance + Math.sin(cap) * decalageDroite,
  }
}

/** Vrai si la fée est à portée et dans le cône du regard du visiteur. */
export function feeRegardee(x, z, cap, feePos) {
  if (!feePos) return false
  const vx = feePos.x - x
  const vz = feePos.z - z
  const distance = Math.hypot(vx, vz)
  if (distance < 0.25 || distance > PORTEE_FEE) return false
  const devant = (vx * Math.sin(cap) + vz * Math.cos(cap)) / distance
  return devant > CHAMP_FEE
}
