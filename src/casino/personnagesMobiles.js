// Position courante des personnages qui se déplacent (l'hôtesse quand elle guide). La visée
// (« Parler ») et les collisions lisent cette position plutôt que leur place fixe du plan.
const positions = new Map()

/** Position actuelle d'un personnage du plan : là où il marche, sinon sa place fixe. */
export const positionPersonnage = (p) => positions.get(p.id) ?? p

/** Appelé à chaque image par le personnage qui marche (Hotesse.jsx). */
export function placerPersonnage(id, x, z) {
  const p = positions.get(id)
  if (p) {
    p.x = x
    p.z = z
  } else positions.set(id, { x, z })
}
