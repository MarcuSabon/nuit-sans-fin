// Règles de déplacement dans la salle : touches, collisions, machine à portée.
// Fonctions pures (sans React ni three.js) : faciles à tester et à relire.
import { MACHINES } from './machines/registre'
import { LARGEUR, PROFONDEUR } from './Salle'

export const RAYON_AVATAR = 0.45
export const VITESSE = 4 // unités par seconde
export const VITESSE_COURSE = 7 // avec Maj enfoncée
export const DEPART = { x: 0, z: 6, cap: Math.PI } // à l'entrée, face au fond de la salle

const RAYON_MACHINE = 0.9 // emprise au sol d'une machine
const PORTEE = 2.6 // distance à laquelle on peut jouer à une machine
const RECUL_TELEPORT = 2 // distance devant la machine quand on y est téléporté

// event.code = position physique de la touche : ZQSD en AZERTY = WASD en QWERTY.
export const TOUCHES = {
  avant: ['KeyW', 'ArrowUp'],
  arriere: ['KeyS', 'ArrowDown'],
  gauche: ['KeyA', 'ArrowLeft'],
  droite: ['KeyD', 'ArrowRight'],
  course: ['ShiftLeft', 'ShiftRight'],
}
export const TOUCHES_DEPLACEMENT = new Set(Object.values(TOUCHES).flat())

/** Direction voulue (vecteur unitaire ou nul) d'après les touches enfoncées. */
export function direction(enfoncees) {
  const appui = (action) => TOUCHES[action].some((code) => enfoncees.has(code))
  const dx = appui('droite') - appui('gauche')
  const dz = appui('arriere') - appui('avant') // « avant » = vers le fond de la salle (-z)
  const longueur = Math.hypot(dx, dz)
  return longueur ? { dx: dx / longueur, dz: dz / longueur, course: appui('course') } : null
}

/** Corrige une position pour qu'elle reste dans la salle et hors des machines. */
export function corrigerPosition(x, z) {
  const limiteX = LARGEUR / 2 - 0.1 - RAYON_AVATAR
  const limiteZ = PROFONDEUR / 2 - 0.1 - RAYON_AVATAR
  x = Math.min(limiteX, Math.max(-limiteX, x))
  z = Math.min(limiteZ, Math.max(-limiteZ, z))

  for (const { position } of MACHINES) {
    const [mx, , mz] = position
    const distance = Math.hypot(x - mx, z - mz)
    const minimum = RAYON_MACHINE + RAYON_AVATAR
    if (distance < minimum) {
      // Repousse l'avatar au bord de la machine : il glisse le long au lieu de se bloquer.
      const ux = distance ? (x - mx) / distance : 0
      const uz = distance ? (z - mz) / distance : 1
      x = mx + ux * minimum
      z = mz + uz * minimum
    }
  }
  return { x, z }
}

/** Identifiant de la machine la plus proche à portée, ou null. */
export function machineProche(x, z) {
  let meilleure = null
  let meilleureDistance = PORTEE
  for (const { id, position } of MACHINES) {
    const distance = Math.hypot(x - position[0], z - position[2])
    if (distance < meilleureDistance) {
      meilleure = id
      meilleureDistance = distance
    }
  }
  return meilleure
}

/** Place devant la façade d'une machine, tourné vers elle. */
export function placeDevant({ position: [mx, , mz], rotation = 0 }) {
  return {
    x: mx + Math.sin(rotation) * RECUL_TELEPORT,
    z: mz + Math.cos(rotation) * RECUL_TELEPORT,
    cap: rotation + Math.PI,
  }
}
