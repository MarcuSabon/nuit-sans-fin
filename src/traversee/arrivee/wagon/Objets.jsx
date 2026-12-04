// Objets du wagon avec lesquels on interagit : l'écran d'information suspendu au plafond, le
// chariot de friandises au fond, la table familiale et son plateau de jeu.
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace } from 'three'
import { useLiberer } from '../atelier'
import Lot from '../Lot'
import { CHARIOT, ECRAN_INFO, TABLE_FAMILLE } from '../plan'
import { texturePlateau } from '../textures'
import { dessinerCarte, dessinerPalettes, HAUTEUR_ECRAN, LARGEUR_ECRAN } from './ecranInfo'

/**
 * Écran d'information. carte : données de la carte du trajet (textes traduits).
 * palettes : { prepa, debut, titre } pendant le passage de la frontière, sinon null.
 */
function EcranInfo({ c, atelier, carte, palettes }) {
  const { geo, mat } = atelier
  const ecran = useRef(null)
  const { texture, materiau } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = LARGEUR_ECRAN
    canvas.height = HAUTEUR_ECRAN
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 4
    return { texture, materiau: new MeshBasicMaterial({ map: texture, toneMapped: false }) }
  }, [])
  useLiberer(useMemo(() => [texture, materiau], [texture, materiau]))
  const dessinee = useRef(null)

  // La carte est redessinée quand ses données changent ; les palettes, à chaque image.
  useEffect(() => {
    dessinee.current = null
  }, [carte, c])
  useFrame(() => {
    const carte2D = ecran.current?.material.map
    if (!carte2D) return
    const ctx = carte2D.image.getContext('2d')
    if (palettes) {
      dessinerPalettes(ctx, c, palettes.prepa, Date.now() - palettes.debut, palettes.titre)
      dessinee.current = null
    } else if (dessinee.current !== carte) {
      dessinerCarte(ctx, c, carte)
      dessinee.current = carte
    } else return
    carte2D.needsUpdate = true
  })

  const { x, y, largeur, hauteur } = ECRAN_INFO
  return (
    <group position={[x, y, 0]}>
      <mesh
        geometry={geo.cube}
        material={mat.sombre}
        scale={[0.06, hauteur + 0.06, largeur + 0.06]}
      />
      <mesh
        ref={ecran}
        geometry={geo.plan}
        material={materiau}
        position-x={0.035}
        rotation-y={Math.PI / 2}
        scale={[largeur, hauteur, 1]}
      />
      {/* Deux tiges qui le tiennent au plafond */}
      <Lot
        geometrie={geo.cube}
        materiau={mat.metal}
        elements={useMemo(
          () => [-0.45, 0.45].map((z) => ({ p: [0, 0.3, z], s: [0.03, 0.4, 0.03] })),
          [],
        )}
      />
    </group>
  )
}

// Chariot de friandises : caisse en métal, plateau doré, bonbons et tablettes en couleur.
function Chariot({ atelier }) {
  const { geo, mat } = atelier
  const e = useMemo(() => {
    const { x, z } = CHARIOT
    const bonbons = { rouge: [], violet: [], creme: [] }
    const couleurs = ['rouge', 'violet', 'creme']
    for (let i = 0; i < 9; i++) {
      bonbons[couleurs[i % 3]].push({
        p: [x - 0.25 + (i % 3) * 0.25, 1.0, z - 0.15 + Math.floor(i / 3) * 0.15],
        s: [0.16, 0.06, 0.1],
      })
    }
    return {
      caisse: [{ p: [x, 0.5, z], s: [0.85, 0.8, 0.5] }],
      dore: [
        { p: [x, 0.93, z], s: [0.9, 0.04, 0.55] },
        { p: [x + 0.47, 1.0, z], s: [0.03, 0.03, 0.5] }, // poignée
      ],
      roues: [-0.35, 0.35].flatMap((dx) =>
        [-0.2, 0.2].map((dz) => ({
          p: [x + dx, 0.06, z + dz],
          s: [0.06, 0.04, 0.06],
          r: [Math.PI / 2, 0, 0],
        })),
      ),
      bonbons,
    }
  }, [])
  return (
    <group>
      <Lot geometrie={geo.cube} materiau={mat.metal} elements={e.caisse} />
      <Lot geometrie={geo.cube} materiau={mat.or} elements={e.dore} />
      <Lot geometrie={geo.cylindre} materiau={mat.sombre} elements={e.roues} />
      <Lot geometrie={geo.cube} materiau={mat.rouge} elements={e.bonbons.rouge} />
      <Lot geometrie={geo.cube} materiau={mat.violet} elements={e.bonbons.violet} />
      <Lot geometrie={geo.cube} materiau={mat.creme} elements={e.bonbons.creme} />
    </group>
  )
}

// Table familiale : un plateau de jeu (le tunnel en 12 cases), deux pions et un dé.
function TableFamille({ c, atelier }) {
  const { geo, mat } = atelier
  const materiaux = useMemo(() => {
    const plateau = texturePlateau(c)
    return {
      plateau: new MeshStandardMaterial({ map: plateau, roughness: 0.7 }),
      textures: [plateau],
    }
  }, [c])
  useLiberer(useMemo(() => Object.values(materiaux).flat(), [materiaux]))
  const { x, z } = TABLE_FAMILLE
  return (
    <group position={[x, 0.765, z]}>
      <mesh
        geometry={geo.plan}
        material={materiaux.plateau}
        rotation-x={-Math.PI / 2}
        scale={[0.5, 0.5, 1]}
      />
      <mesh
        geometry={geo.cylindre}
        material={mat.rouge}
        position={[-0.17, 0.04, 0.15]}
        scale={[0.025, 0.08, 0.025]}
      />
      <mesh
        geometry={geo.cylindre}
        material={mat.violet}
        position={[0.17, 0.04, -0.15]}
        scale={[0.025, 0.08, 0.025]}
      />
      <mesh
        geometry={geo.cube}
        material={mat.creme}
        position={[0.05, 0.025, 0.3]}
        rotation-y={0.5}
        scale={0.05}
      />
    </group>
  )
}

export default function Objets({ c, atelier, carte, palettes }) {
  return (
    <>
      <EcranInfo c={c} atelier={atelier} carte={carte} palettes={palettes} />
      <Chariot atelier={atelier} />
      <TableFamille c={c} atelier={atelier} />
    </>
  )
}
