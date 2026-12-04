// Dehors, vu du wagon : le paysage défile en trois couches à vitesses différentes (proche :
// poteaux et clôture ; milieu : arbres et maisons ; loin : collines et éoliennes), puis le
// tunnel et ses lampes qui filent. `avance` (ref) est la distance parcourue par le train.
// Les objets répétés sont dessinés en une fois (instancing) avec des géométries partagées.
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { BackSide, Object3D } from 'three'
import { hasard } from '../textures'

// Répète un motif de période P quatre fois (de -2P à 2P) : décalé de 0 à P, il couvre
// toujours la vue.
function repeter(motif, periode) {
  return [-2, -1, 0, 1].flatMap((k) => motif.map((p) => ({ ...p, x: p.x + k * periode })))
}

/** Objets identiques dessinés en un seul appel (instancing). */
export function Rangee({ geometrie, couleur, emissif, positions }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const o = new Object3D()
    positions.forEach((p, i) => {
      o.position.set(p.x, p.y ?? 0, p.z)
      o.scale.set(p.sx ?? 1, p.sy ?? 1, p.sz ?? 1)
      o.rotation.set(0, p.ry ?? 0, 0)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [positions])
  return (
    <instancedMesh ref={ref} args={[geometrie, undefined, positions.length]}>
      <meshStandardMaterial
        color={couleur}
        emissive={emissif ?? '#000000'}
        emissiveIntensity={emissif ? 1 : 0}
      />
    </instancedMesh>
  )
}

function Eolienne({ x, z, echelle, c, geometries }) {
  const rotor = useRef(null)
  useFrame((_, delta) => {
    if (rotor.current) rotor.current.rotation.z += delta * 1.2
  })
  return (
    <group position={[x, 0, z]} scale={echelle}>
      <mesh geometry={geometries.mat} position-y={6}>
        <meshStandardMaterial color={c.creme} />
      </mesh>
      <group ref={rotor} position={[0, 12, 0.4]}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            geometry={geometries.pale}
            rotation-z={(i * 2 * Math.PI) / 3}
            position={[0, 0, 0]}
          >
            <meshStandardMaterial color={c.creme} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function PaysageDefilant({ avance, c, geometries, avecEoliennes = true }) {
  const proche = useRef(null)
  const milieu = useRef(null)
  const loin = useRef(null)

  const couches = useMemo(() => {
    const r = hasard(42)
    const poteaux = repeter(
      Array.from({ length: 6 }, (_, i) => ({ x: i * 8, y: 2.25, z: -4.4 })),
      48,
    )
    const piquets = repeter(
      Array.from({ length: 30 }, (_, i) => ({ x: i * 1.6, y: 0.15, z: -3.2 })),
      48,
    )
    const arbres = repeter(
      Array.from({ length: 22 }, () => {
        const s = 0.8 + r() * 0.9
        return { x: r() * 120, z: -11 - r() * 22, sx: s, sy: s, sz: s }
      }),
      120,
    )
    const maisons = repeter(
      Array.from({ length: 6 }, () => ({
        x: r() * 120,
        z: -16 - r() * 14,
        ry: r() * 0.6 - 0.3,
      })),
      120,
    )
    const collines = repeter(
      Array.from({ length: 7 }, () => ({
        x: r() * 400,
        z: -85 - r() * 30,
        y: -2,
        sx: 30 + r() * 30,
        sy: 8 + r() * 8,
        sz: 12,
      })),
      400,
    )
    const eoliennes = Array.from({ length: 5 }, () => ({
      x: r() * 400 - 200,
      z: -60 - r() * 20,
      echelle: 0.8 + r() * 0.4,
    }))
    return {
      poteaux,
      piquets,
      arbres,
      troncs: arbres.map((a) => ({ ...a, y: 0.6 * a.sy })),
      feuillages: arbres.map((a) => ({ ...a, y: 2 * a.sy })),
      maisons: maisons.map((m) => ({ ...m, y: 1.2 })),
      toits: maisons.map((m) => ({ ...m, y: 2.9, sx: 1.15, sz: 1.15 })),
      collines,
      eoliennes,
    }
  }, [])

  // Chaque couche avance à sa vitesse, modulo sa période (motif qui se répète).
  useFrame(() => {
    const a = avance.current
    if (proche.current) proche.current.position.x = a % 48
    if (milieu.current) milieu.current.position.x = (a * 0.4) % 120
    if (loin.current) loin.current.position.x = (a * 0.06) % 400
  })

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.6, -100]}>
        <planeGeometry args={[600, 196]} />
        <meshStandardMaterial color={c.terre} roughness={1} />
      </mesh>
      <mesh position={[0, 0.55, -3.2]}>
        <boxGeometry args={[600, 0.06, 0.06]} />
        <meshStandardMaterial color={c.bois} />
      </mesh>
      <group ref={proche} position-y={-0.6}>
        <Rangee geometrie={geometries.poteau} couleur={c.metal} positions={couches.poteaux} />
        <Rangee geometrie={geometries.piquet} couleur={c.bois} positions={couches.piquets} />
      </group>
      <group ref={milieu} position-y={-0.6}>
        <Rangee geometrie={geometries.tronc} couleur={c.bois} positions={couches.troncs} />
        <Rangee geometrie={geometries.feuillage} couleur={c.arbre} positions={couches.feuillages} />
        <Rangee geometrie={geometries.maison} couleur={c.maison} positions={couches.maisons} />
        <Rangee geometrie={geometries.toit} couleur={c.rouge} positions={couches.toits} />
      </group>
      <group ref={loin} position-y={-0.6}>
        <Rangee geometrie={geometries.colline} couleur={c.colline} positions={couches.collines} />
        {avecEoliennes &&
          couches.eoliennes.map((e, i) => (
            <Eolienne key={i} {...e} c={c} geometries={geometries} />
          ))}
      </group>
    </group>
  )
}

export function TunnelDefilant({ avance, c, geometries }) {
  const lampes = useRef(null)
  const positions = useMemo(
    () =>
      repeter(
        Array.from({ length: 8 }, (_, i) => ({ x: i * 5, y: i % 2 ? 1.0 : 1.7, z: -4.1 })),
        40,
      ),
    [],
  )
  useFrame(() => {
    if (lampes.current) lampes.current.position.x = (avance.current * 1.3) % 40
  })
  return (
    <group>
      <mesh rotation-z={Math.PI / 2} position={[0, 1.2, 0]}>
        <cylinderGeometry args={[4.6, 4.6, 300, 24, 1, true]} />
        <meshStandardMaterial color={c.tunnel} side={BackSide} roughness={1} />
      </mesh>
      <group ref={lampes}>
        <Rangee
          geometrie={geometries.lampe}
          couleur={c.creme}
          emissif={c.or}
          positions={positions}
        />
      </group>
    </group>
  )
}
