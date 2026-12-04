// Vestibule à l'avant du wagon : cloison vitrée côté sièges, porte d'embarquement sur le côté
// (elle se ferme au départ), et au fond LA PORTE DU CASINO : dorée, sous une plaque bilingue,
// dans un halo. Quand on l'ouvre, ses deux battants s'écartent sur la lumière du casino.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, MeshBasicMaterial } from 'three'
import { useLiberer } from '../atelier'
import Lot from '../Lot'
import { FERMETURE, PORTE_EMBARQUEMENT, VESTIBULE, WAGON } from '../plan'
import { melange, texturePlaque } from '../textures'

const { avant: AVANT, demiLargeur: L, hauteur: H } = WAGON
const DEMI_PORTE = 0.5
const HAUT_PORTE = 2.1
const OUVERTURE = 700 // ms

const lisse = (p) => p * p * (3 - 2 * p)
const entre = (v) => Math.min(1, Math.max(0, v))

function construire() {
  const zp = (z1, z2) => ({ z: (z1 + z2) / 2, l: z2 - z1 })
  // Fond du wagon autour de la porte du casino, et son linteau.
  const fond = [zp(-L, -DEMI_PORTE), zp(DEMI_PORTE, L)].map(({ z, l }) => ({
    p: [AVANT - 0.04, H / 2, z],
    s: [0.08, H, l],
  }))
  fond.push({
    p: [AVANT - 0.04, (HAUT_PORTE + H) / 2, 0],
    s: [0.08, H - HAUT_PORTE, 2 * DEMI_PORTE],
  })
  // Cloison vitrée : montants en bois et vitres de part et d'autre du passage.
  const montants = [-L, -DEMI_PORTE, DEMI_PORTE, L].map((z) => ({
    p: [VESTIBULE, H / 2, z],
    s: [0.08, H, 0.08],
  }))
  montants.push({ p: [VESTIBULE, H - 0.15, 0], s: [0.08, 0.3, 2 * L] })
  const vitres = [zp(-L, -DEMI_PORTE), zp(DEMI_PORTE, L)].map(({ z, l }) => ({
    p: [VESTIBULE, (H - 0.3) / 2, z],
    s: [0.02, H - 0.3, l],
  }))
  // Encadrement doré de la porte du casino.
  const cadre = [
    { p: [AVANT + 0.02, HAUT_PORTE + 0.04, 0], s: [0.06, 0.08, 2 * DEMI_PORTE + 0.16] },
    { p: [AVANT + 0.02, HAUT_PORTE / 2, -DEMI_PORTE - 0.04], s: [0.06, HAUT_PORTE, 0.08] },
    { p: [AVANT + 0.02, HAUT_PORTE / 2, DEMI_PORTE + 0.04], s: [0.06, HAUT_PORTE, 0.08] },
  ]
  return { fond: [...fond, ...montants], vitres, cadre }
}

export default function Vestibule({ c, atelier, debutWagon, ouverture, plaque }) {
  const { geo, mat } = atelier
  const e = useMemo(() => construire(), [])
  const battantG = useRef(null)
  const battantD = useRef(null)
  const embarquement = useRef(null)

  const materiaux = useMemo(() => {
    const texture = texturePlaque(c, plaque)
    return {
      plaque: new MeshBasicMaterial({ map: texture, toneMapped: false }),
      // Derrière la porte : la lumière dorée du casino.
      lumiere: new MeshBasicMaterial({ color: melange(c.or, c.creme, 0.4), toneMapped: false }),
      quai: new MeshBasicMaterial({ color: c.quai }),
      halo: new MeshBasicMaterial({
        map: atelier.textures[0],
        color: c.or,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
      textures: [texture],
    }
  }, [c, plaque, atelier])
  useLiberer(useMemo(() => Object.values(materiaux).flat(), [materiaux]))

  useFrame(() => {
    // Porte d'embarquement : elle coulisse et se ferme juste après la montée à bord.
    if (embarquement.current) {
      const p = debutWagon
        ? entre((Date.now() - debutWagon - FERMETURE.debut) / FERMETURE.duree)
        : 1
      embarquement.current.position.x =
        PORTE_EMBARQUEMENT.x + PORTE_EMBARQUEMENT.largeur * (1 - lisse(p))
    }
    // Porte du casino : les deux battants s'écartent.
    const o = ouverture ? lisse(entre((Date.now() - ouverture) / OUVERTURE)) : 0
    if (battantG.current) battantG.current.position.z = -DEMI_PORTE / 2 - o * DEMI_PORTE
    if (battantD.current) battantD.current.position.z = DEMI_PORTE / 2 + o * DEMI_PORTE
  })

  return (
    <group>
      <Lot geometrie={geo.cube} materiau={mat.bois} elements={e.fond} />
      <Lot geometrie={geo.cube} materiau={mat.verriere} elements={e.vitres} />
      <Lot geometrie={geo.cube} materiau={mat.or} elements={e.cadre} />

      {/* Porte du casino : deux battants dorés, la lumière derrière, la plaque, le halo */}
      <mesh
        ref={battantG}
        geometry={geo.cube}
        material={mat.or}
        position={[AVANT + 0.03, HAUT_PORTE / 2, -DEMI_PORTE / 2]}
        scale={[0.04, HAUT_PORTE, DEMI_PORTE]}
      />
      <mesh
        ref={battantD}
        geometry={geo.cube}
        material={mat.or}
        position={[AVANT + 0.03, HAUT_PORTE / 2, DEMI_PORTE / 2]}
        scale={[0.04, HAUT_PORTE, DEMI_PORTE]}
      />
      <mesh
        geometry={geo.plan}
        material={materiaux.lumiere}
        position={[AVANT - 0.1, HAUT_PORTE / 2, 0]}
        rotation-y={Math.PI / 2}
        scale={[2 * DEMI_PORTE, HAUT_PORTE, 1]}
      />
      <mesh
        geometry={geo.plan}
        material={materiaux.plaque}
        position={[AVANT + 0.07, 2.26, 0]}
        rotation-y={Math.PI / 2}
        scale={[1.02, 0.3, 1]}
      />
      <mesh
        geometry={geo.plan}
        material={materiaux.halo}
        position={[AVANT + 0.1, 1.15, 0]}
        rotation-y={Math.PI / 2}
        scale={[2.2, 2.6, 1]}
      />

      {/* Porte d'embarquement, et le quai derrière tant qu'elle est ouverte */}
      <mesh
        geometry={geo.plan}
        material={materiaux.quai}
        position={[PORTE_EMBARQUEMENT.x, 1.05, L + 0.12]}
        rotation-y={Math.PI}
        scale={[PORTE_EMBARQUEMENT.largeur, 2.1, 1]}
      />
      <mesh
        ref={embarquement}
        geometry={geo.cube}
        material={mat.metal}
        position={[PORTE_EMBARQUEMENT.x, 1.05, L - 0.02]}
        scale={[PORTE_EMBARQUEMENT.largeur, 2.1, 0.05]}
      />
    </group>
  )
}
