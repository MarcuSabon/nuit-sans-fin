// Modèles 3D low-poly (kits Kenney, CC0 : voir public/modeles/CREDITS.md).
// useModele(nom) renvoie une copie prête à poser : à la bonne échelle et aux couleurs de la charte.
//
// Les kits Kenney colorent leurs modèles avec une petite palette (Textures/colormap.png).
// Au chargement, ses violets et roses deviennent le rouge de la charte et ses orangés son or :
// tous les modèles parlent ainsi la même langue visuelle que le reste du site, et theme.css
// reste la seule source des couleurs (AGENTS.md §5).
import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Box3, CanvasTexture, Color, Group, Vector3 } from 'three'
import { clone as clonerAvecSquelette } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { useCouleursCasino } from './useCouleursCasino'

const DOSSIER = `${import.meta.env.BASE_URL}modeles/`

// Échelles : les kits « mini » sont à environ 1/2 ; le kit de meubles a sa propre échelle.
const MINI = 2
const PERSONNAGE = 2.2
const MEUBLE = 1.75

export const MODELES = {
  machineASous: { url: 'kenney-arcade/gambling-machine.glb', echelle: MINI },
  roue: { url: 'kenney-arcade/prize-wheel.glb', echelle: 2.3 },
  caisse: { url: 'kenney-arcade/cash-register.glb', echelle: 0.9 },
  cocktail: { url: 'kenney-nourriture/cocktail.glb', echelle: 0.55 },
  verreVin: { url: 'kenney-nourriture/glass-wine.glb', echelle: 0.55 },
  bouteille: { url: 'kenney-nourriture/wine-red.glb', echelle: 0.55 },
  soda: { url: 'kenney-nourriture/soda-bottle.glb', echelle: 0.55 },
  tabouret: { url: 'kenney-meubles/stoolBar.glb', echelle: MEUBLE },
  canape: { url: 'kenney-meubles/loungeSofa.glb', echelle: MEUBLE },
  plante: { url: 'kenney-meubles/pottedPlant.glb', echelle: MEUBLE },
  murBrique: { url: 'kenney-donjon/wall.glb', echelle: 0.16 },
  ...Object.fromEntries(
    [
      'female-b',
      'male-c',
      'male-e',
      'male-a',
      'female-d',
      'male-b',
      'male-f',
      'male-g',
      'female-e',
    ].map((id) => [
      `personnage-${id}`,
      { url: `kenney-personnages/character-${id}.glb`, echelle: PERSONNAGE },
    ]),
  ),
}

/** Lance le téléchargement de tous les modèles dès que la 3D s'ouvre. */
export function prechargerModeles() {
  for (const { url } of Object.values(MODELES)) useGLTF.preload(DOSSIER + url)
}

// --- Couleurs : violets → rouge de la charte, orangés → or de la charte ---

const hsl = { h: 0, s: 0, l: 0 }

/** Nouvelle teinte d'une couleur (h, s dans [0, 1]) ou null si on la garde. */
function nouvelleTeinte(h, s, cibles) {
  if (s < 0.2) return null // gris, noirs, blancs : inchangés
  if (h > 0.68 && h < 0.97) return cibles.rouge // violets, magentas, roses
  if (h > 0.05 && h < 0.16) return cibles.or // orangés, jaunes
  return null
}

function rgbVersHsl(r, g, b) {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h =
    max === r
      ? ((g - b) / d + (g < b ? 6 : 0)) / 6
      : max === g
        ? ((b - r) / d + 2) / 6
        : ((r - g) / d + 4) / 6
  return [h, s, l]
}

const texturesTeintees = new Map() // une seule palette teintée par fichier d'origine
const materiauxTeintes = new Map()

function teinterTexture(texture, cibles) {
  if (texturesTeintees.has(texture)) return texturesTeintees.get(texture)
  const { image } = texture
  const toile = document.createElement('canvas')
  toile.width = image.width
  toile.height = image.height
  const ctx = toile.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const pixels = ctx.getImageData(0, 0, toile.width, toile.height)
  const d = pixels.data
  const couleur = new Color()
  for (let i = 0; i < d.length; i += 4) {
    const [h, s, l] = rgbVersHsl(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255)
    const teinte = nouvelleTeinte(h, s, cibles)
    if (teinte === null) continue
    couleur.setHSL(teinte, Math.min(1, s), l)
    d[i] = couleur.r * 255
    d[i + 1] = couleur.g * 255
    d[i + 2] = couleur.b * 255
  }
  ctx.putImageData(pixels, 0, 0)

  const copie = new CanvasTexture(toile)
  for (const cle of ['flipY', 'colorSpace', 'magFilter', 'minFilter', 'wrapS', 'wrapT']) {
    copie[cle] = texture[cle]
  }
  texturesTeintees.set(texture, copie)
  return copie
}

function teinterMateriau(materiau, cibles) {
  if (materiauxTeintes.has(materiau)) return materiauxTeintes.get(materiau)
  const copie = materiau.clone()
  if (copie.map) copie.map = teinterTexture(copie.map, cibles)
  else if (copie.color) {
    copie.color.getHSL(hsl)
    const teinte = nouvelleTeinte(hsl.h, hsl.s, cibles)
    if (teinte !== null) copie.color.setHSL(teinte, hsl.s, hsl.l)
  }
  materiauxTeintes.set(materiau, copie)
  return copie
}

/**
 * Copie d'un modèle, à poser avec <primitive object={…} />.
 * Les copies partagent géométries et matériaux : en poser beaucoup reste léger.
 */
export function useModele(nom) {
  const { url, echelle } = MODELES[nom]
  const { scene } = useGLTF(DOSSIER + url)
  const c = useCouleursCasino()
  const invalidate = useThree((s) => s.invalidate)

  // Rendu à la demande : un modèle qui arrive après le chargement redemande une image.
  useEffect(() => invalidate(), [scene, invalidate])

  return useMemo(() => {
    const cibles = {
      rouge: new Color(c.rouge).getHSL(hsl).h,
      or: new Color(c.or).getHSL(hsl).h,
    }
    const copie = clonerAvecSquelette(scene)
    copie.traverse((objet) => {
      if (objet.isMesh) objet.material = teinterMateriau(objet.material, cibles)
    })
    copie.scale.setScalar(echelle)

    // Recentre : pied du modèle au sol, centre de son emprise sur l'origine
    // (certains kits ont leur origine dans un coin).
    const boite = new Box3().setFromObject(copie)
    const centre = boite.getCenter(new Vector3())
    copie.position.set(-centre.x, -boite.min.y, -centre.z)
    const support = new Group()
    support.add(copie)
    return support
  }, [scene, echelle, c])
}

/** Animations d'un modèle (personnages Kenney : 'idle', 'walk', 'static'…). */
export function useAnimationsModele(nom) {
  return useGLTF(DOSSIER + MODELES[nom].url).animations
}
