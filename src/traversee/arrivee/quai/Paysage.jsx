// Autour de la gare, à la nuit tombante : ciel en dégradé (couchant orangé à l'horizon,
// violet de nuit en haut), étoiles, collines en silhouette, lumières de la ville au loin,
// et, au bout de la voie, le portail du tunnel sous la Manche.
// Tout est immobile : rien à redessiner tant que le visiteur ne bouge pas.
import { useEffect, useMemo } from 'react'
import { BackSide, BufferGeometry, Float32BufferAttribute } from 'three'
import { useLiberer } from '../atelier'
import Lot from '../Lot'
import { Z_TRAIN } from '../plan'
import { hasard, nuance, textureCiel } from '../textures'

const RAYON_CIEL = 190
const X_PORTAIL = 62

/** Points répartis sur une portion de sphère (étoiles, lumières de la ville). */
function nuage(nombre, graine, placer) {
  const r = hasard(graine)
  const positions = []
  for (let i = 0; i < nombre; i++) positions.push(...placer(r))
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(positions, 3))
  return g
}

function construireCollines() {
  const r = hasard(23)
  const collines = Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2 + r() * 0.3
    const d = 115 + r() * 35
    return {
      p: [Math.cos(angle) * d, -7, Math.sin(angle) * d],
      s: [30 + r() * 25, 12 + r() * 12, 22 + r() * 12],
      r: [0, -angle, 0],
    }
  })
  // La colline que perce le tunnel.
  collines.push({ p: [X_PORTAIL + 20, -5, Z_TRAIN], s: [22, 15, 34] })
  return collines
}

export default function Paysage({ c, atelier }) {
  const { geo, mat } = atelier
  const ciel = useMemo(() => textureCiel(c), [c])
  useLiberer(ciel)
  const collines = useMemo(() => construireCollines(), [])
  const etoiles = useMemo(
    () =>
      nuage(260, 5, (r) => {
        const angle = r() * Math.PI * 2
        const hauteur = 0.2 + r() * 1.25 // au-dessus de l'horizon
        const d = RAYON_CIEL - 10
        return [
          Math.cos(angle) * Math.cos(hauteur) * d,
          Math.sin(hauteur) * d,
          Math.sin(angle) * Math.cos(hauteur) * d,
        ]
      }),
    [],
  )
  // Lumières de la ville et des villages, surtout dans l'axe du quai (là où on les voit).
  const ville = useMemo(
    () =>
      nuage(140, 9, (r) => {
        const cote = r() < 0.5 ? 0 : Math.PI
        const angle = cote + (r() - 0.5) * 1.2
        const d = 95 + r() * 10
        return [Math.cos(angle) * d, 0.5 + r() * 4, Math.sin(angle) * d]
      }),
    [],
  )
  useEffect(
    () => () => {
      etoiles.dispose()
      ville.dispose()
    },
    [etoiles, ville],
  )

  return (
    <group>
      <mesh renderOrder={-1}>
        <sphereGeometry args={[RAYON_CIEL, 32, 16]} />
        <meshBasicMaterial map={ciel} side={BackSide} fog={false} depthWrite={false} />
      </mesh>
      <points geometry={etoiles}>
        <pointsMaterial
          color={c.creme}
          size={2}
          sizeAttenuation={false}
          fog={false}
          transparent
          opacity={0.85}
        />
      </points>
      <points geometry={ville}>
        <pointsMaterial color={c.or} size={2.5} sizeAttenuation={false} fog={false} />
      </points>
      <Lot geometrie={geo.sphere} materiau={mat.colline} elements={collines} />

      {/* Le sol autour de la gare */}
      <mesh geometry={geo.disque} material={mat.sol} position-y={-1.3} scale={RAYON_CIEL} />

      {/* Portail du tunnel : un mur clair, une ouverture voûtée, un signal vert. */}
      <group position={[X_PORTAIL, 0, Z_TRAIN]}>
        <mesh geometry={geo.cube} position={[0, 3.5, 0]} scale={[1.5, 11, 18]}>
          <meshStandardMaterial color={c.craie} roughness={0.9} />
        </mesh>
        <mesh geometry={geo.cube} position={[-0.78, 1.5, 0]} scale={[0.1, 5, 5.2]}>
          <meshBasicMaterial color={c.fond} />
        </mesh>
        <mesh
          geometry={geo.cylindre}
          position={[-0.78, 4, 0]}
          rotation-z={Math.PI / 2}
          scale={[2.6, 0.1, 2.6]}
        >
          <meshBasicMaterial color={c.fond} />
        </mesh>
        <mesh geometry={geo.sphere} position={[-3, 3.2, 3]} scale={0.18}>
          <meshBasicMaterial color={nuance(c.terre, 0.2)} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}
