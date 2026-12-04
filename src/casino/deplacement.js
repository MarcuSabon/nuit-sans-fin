// Règles de déplacement à la première personne : touches, collisions, machine regardée.
// Fonctions pures (sans React ni three.js) : faciles à tester et à relire.
// Le « cap » est l'angle du regard autour de l'axe vertical : on regarde vers (sin cap, cos cap).
import { MACHINES } from './machines/registre'
import { BOITES, CERCLES, DEPART_PLAN, PERSONNAGES, PORTE_MUSEE, RAYON_PERSONNAGE } from './plan'
import { positionPersonnage } from './personnagesMobiles'

const PERSONNAGES_MOBILES = PERSONNAGES.filter((p) => p.guide)

export const RAYON_VISITEUR = 0.4
export const HAUTEUR_YEUX = 1.6
export const HAUTEUR_YEUX_ACCROUPI = 0.95
export const FACTEUR_ACCROUPI = 0.45 // on avance moins vite accroupi
export const VITESSE = 3.5 // unités par seconde
export const VITESSE_COURSE = 6 // avec Maj enfoncée
export const VITESSE_ROTATION = 2 // radians par seconde (flèches gauche / droite)
export const SENSIBILITE_SOURIS = 0.0022 // radians par pixel de souris
export const SENSIBILITE_DOIGT = 0.005 // radians par pixel glissé au doigt
export const INCLINAISON_MAX = 1.25 // limite du regard haut / bas (≈ 72°), sert seulement au regard
export const DEPART = { ...DEPART_PLAN, inclinaison: 0 } // à l'entrée, face au nord

// Saut : impulsion verticale puis gravité (environ 80 cm de haut).
export const IMPULSION_SAUT = 4.5 // m/s
export const GRAVITE = 12 // m/s²

// Sensation de marche : la tête monte et descend à chaque pas, et se balance un peu.
export const LONGUEUR_PAS = 0.75 // mètres parcourus par pas
export const AMPLITUDE_PAS = 0.05 // mètres de haut en bas
export const AMPLITUDE_BALANCEMENT = 0.012 // radians de roulis

const RAYON_MACHINE = 1 // emprise au sol d'une machine jouable (sa fiche peut la changer : `emprise`)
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

/** Repousse un cercle hors d'une boîte au sol ; renvoie la position corrigée. */
function horsDeLaBoite(x, z, rayon, { x1, x2, z1, z2 }) {
  const px = Math.min(x2, Math.max(x1, x)) // point de la boîte le plus proche
  const pz = Math.min(z2, Math.max(z1, z))
  const dx = x - px
  const dz = z - pz
  const distance = Math.hypot(dx, dz)
  if (distance >= rayon) return { x, z }
  if (distance > 0) return { x: px + (dx / distance) * rayon, z: pz + (dz / distance) * rayon }
  // Centre dans la boîte : on sort par le côté le plus proche.
  const sorties = [
    { x: x1 - rayon, z, d: x - x1 },
    { x: x2 + rayon, z, d: x2 - x },
    { x, z: z1 - rayon, d: z - z1 },
    { x, z: z2 + rayon, d: z2 - z },
  ]
  return sorties.reduce((a, b) => (b.d < a.d ? b : a))
}

/** Repousse un cercle hors d'un autre cercle : il glisse le long au lieu de se bloquer. */
function horsDuCercle(x, z, rayon, cx, cz, rayonObstacle) {
  const distance = Math.hypot(x - cx, z - cz)
  const minimum = rayon + rayonObstacle
  if (distance >= minimum) return { x, z }
  const ux = distance ? (x - cx) / distance : 0
  const uz = distance ? (z - cz) / distance : 1
  return { x: cx + ux * minimum, z: cz + uz * minimum }
}

/** Corrige une position : hors des murs, des rangées de machines, des tables et des machines. */
export function corrigerPosition(x, z) {
  let p = { x, z }
  // Deux passes : un coin entre deux obstacles est bien résolu.
  for (let passe = 0; passe < 2; passe++) {
    for (const boite of BOITES) p = horsDeLaBoite(p.x, p.z, RAYON_VISITEUR, boite)
    for (const c of CERCLES) p = horsDuCercle(p.x, p.z, RAYON_VISITEUR, c.x, c.z, c.rayon)
    for (const pnj of PERSONNAGES_MOBILES) {
      const { x: px, z: pz } = positionPersonnage(pnj)
      p = horsDuCercle(p.x, p.z, RAYON_VISITEUR, px, pz, RAYON_PERSONNAGE)
    }
    for (const { position, emprise = RAYON_MACHINE } of MACHINES) {
      p = horsDuCercle(p.x, p.z, RAYON_VISITEUR, position[0], position[2], emprise)
    }
  }
  return p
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

const PORTEE_PERSONNAGE = 3.6 // on parle par-dessus un comptoir ou une table

/** Identifiant du personnage proche ET devant le visiteur (le plus proche), ou null. */
export function personnageRegarde(x, z, cap) {
  let meilleur = null
  let meilleureDistance = PORTEE_PERSONNAGE
  for (const p of PERSONNAGES) {
    const ici = positionPersonnage(p) // là où il est vraiment (l'hôtesse peut être partie)
    const vx = ici.x - x
    const vz = ici.z - z
    const distance = Math.hypot(vx, vz)
    const devant = distance && (vx * Math.sin(cap) + vz * Math.cos(cap)) / distance
    if (distance < meilleureDistance && devant > CHAMP_INTERACTION) {
      meilleur = p.id
      meilleureDistance = distance
    }
  }
  return meilleur
}

/** 'porte-musee' si le visiteur est devant la porte du wagon-musée et la regarde, sinon null. */
export function porteRegardee(x, z, cap) {
  const vx = PORTE_MUSEE.x - x
  const vz = PORTE_MUSEE.z - z
  const distance = Math.hypot(vx, vz)
  const devant = distance && (vx * Math.sin(cap) + vz * Math.cos(cap)) / distance
  return distance < PORTEE && devant > CHAMP_INTERACTION ? PORTE_MUSEE.id : null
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
