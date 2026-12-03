// Règles de déplacement à la première personne : touches, collisions, machine regardée.
// Fonctions pures (sans React ni three.js) : faciles à tester et à relire.
// Le « cap » est l'angle du regard autour de l'axe vertical : on regarde vers (sin cap, cos cap).
import { MACHINES } from './machines/registre'
import { LARGEUR, PROFONDEUR } from './Salle'

export const RAYON_VISITEUR = 0.4
export const HAUTEUR_YEUX = 1.6
export const HAUTEUR_YEUX_ACCROUPI = 0.95
export const FACTEUR_ACCROUPI = 0.45 // on avance moins vite accroupi
export const VITESSE = 3.5 // unités par seconde
export const VITESSE_COURSE = 6 // avec Maj enfoncée
export const VITESSE_ROTATION = 2 // radians par seconde (flèches gauche / droite)
export const SENSIBILITE_SOURIS = 0.0022 // radians par pixel de souris
export const SENSIBILITE_DOIGT = 0.005 // radians par pixel glissé au doigt
export const INCLINAISON_MAX = 0.7 // on ne peut pas regarder plus haut / plus bas
export const DEPART = { x: 0, z: 6, cap: Math.PI, inclinaison: 0 } // à l'entrée, face au fond

// Saut : impulsion verticale puis gravité (environ 80 cm de haut).
export const IMPULSION_SAUT = 4.5 // m/s
export const GRAVITE = 12 // m/s²

// Sensation de marche : la tête monte et descend à chaque pas, et se balance un peu.
export const LONGUEUR_PAS = 0.75 // mètres parcourus par pas
export const AMPLITUDE_PAS = 0.05 // mètres de haut en bas
export const AMPLITUDE_BALANCEMENT = 0.012 // radians de roulis

const RAYON_MACHINE = 0.9 // emprise au sol d'une machine (sa fiche peut la changer : `emprise`)
const PORTEE = 2.8 // distance à laquelle on peut jouer à une machine
const CHAMP_INTERACTION = Math.cos((55 * Math.PI) / 180) // la machine doit être devant soi
const RECUL_TELEPORT = 2.2 // distance devant la machine quand on y est téléporté

// event.code = position physique de la touche : ZQSD en AZERTY = WASD en QWERTY.
export const TOUCHES = {
  avant: ['KeyW', 'ArrowUp'],
  arriere: ['KeyS', 'ArrowDown'],
  gauche: ['KeyA'], // pas de côté
  droite: ['KeyD'],
  tournerGauche: ['ArrowLeft'],
  tournerDroite: ['ArrowRight'],
  course: ['ShiftLeft', 'ShiftRight'],
  saut: ['Space'],
  accroupi: ['KeyE'], // maintenir pour rester accroupi
}
export const TOUCHES_DEPLACEMENT = new Set(Object.values(TOUCHES).flat())

/**
 * Intention du visiteur d'après les touches enfoncées :
 * déplacement { dx, dz } unitaire (ou null), rotation (-1, 0, 1), course, saut, accroupi.
 */
export function intention(enfoncees, cap) {
  const appui = (action) => TOUCHES[action].some((code) => enfoncees.has(code))
  const avance = appui('avant') - appui('arriere')
  const cote = appui('droite') - appui('gauche')
  const rotation = appui('tournerGauche') - appui('tournerDroite')

  // Devant = (sin cap, cos cap) ; à droite = (-cos cap, sin cap).
  const dx = Math.sin(cap) * avance - Math.cos(cap) * cote
  const dz = Math.cos(cap) * avance + Math.sin(cap) * cote
  const longueur = Math.hypot(dx, dz)
  return {
    deplacement: longueur ? { dx: dx / longueur, dz: dz / longueur } : null,
    rotation,
    course: appui('course'),
    saut: appui('saut'),
    accroupi: appui('accroupi'),
  }
}

/** Corrige une position pour qu'elle reste dans la salle et hors des machines. */
export function corrigerPosition(x, z) {
  const limiteX = LARGEUR / 2 - 0.1 - RAYON_VISITEUR
  const limiteZ = PROFONDEUR / 2 - 0.1 - RAYON_VISITEUR
  x = Math.min(limiteX, Math.max(-limiteX, x))
  z = Math.min(limiteZ, Math.max(-limiteZ, z))

  for (const { position, emprise = RAYON_MACHINE } of MACHINES) {
    const [mx, , mz] = position
    const distance = Math.hypot(x - mx, z - mz)
    const minimum = emprise + RAYON_VISITEUR
    if (distance < minimum) {
      // Repousse le visiteur au bord de la machine : il glisse le long au lieu de se bloquer.
      const ux = distance ? (x - mx) / distance : 0
      const uz = distance ? (z - mz) / distance : 1
      x = mx + ux * minimum
      z = mz + uz * minimum
    }
  }
  return { x, z }
}

/** Identifiant de la machine proche ET devant le visiteur (la plus proche), ou null. */
export function machineRegardee(x, z, cap) {
  let meilleure = null
  let meilleureDistance = PORTEE
  for (const { id, position, emprise = RAYON_MACHINE } of MACHINES) {
    const vx = position[0] - x
    const vz = position[2] - z
    const distance = Math.hypot(vx, vz)
    const devant = distance && (vx * Math.sin(cap) + vz * Math.cos(cap)) / distance
    // Distance comptée depuis le bord de la machine : une grande machine se joue d'aussi loin.
    const bord = distance - (emprise - RAYON_MACHINE)
    if (bord < meilleureDistance && devant > CHAMP_INTERACTION) {
      meilleure = id
      meilleureDistance = bord
    }
  }
  return meilleure
}

/** Place devant la façade d'une machine, le regard tourné vers elle. */
export function placeDevant({ position: [mx, , mz], rotation = 0, emprise = RAYON_MACHINE }) {
  const recul = RECUL_TELEPORT + emprise - RAYON_MACHINE
  return {
    x: mx + Math.sin(rotation) * recul,
    z: mz + Math.cos(rotation) * recul,
    cap: rotation + Math.PI,
    inclinaison: -0.15, // regard un peu baissé, vers l'écran de la machine
  }
}
