// La vie sur le quai : trois voyageurs en décor (une qui attend, un qui lit son journal, un
// autre avec ses valises), des plantes, des valises et des pigeons qui picorent.
// Les pigeons bougent par petits à-coups (une image tous les 450 ms, pas une animation
// continue) et restent immobiles si le visiteur préfère réduire les animations.
import { useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { useModele } from '../../../casino/modeles'
import { placer } from '../atelier'
import Lot from '../Lot'
import { PIGEONS, PLANTES, VALISES, VOYAGEURS } from '../plan'

const PAS_PIGEONS = 450

function Modele({ nom, x, z, rotation = 0 }) {
  const objet = useModele(nom)
  return <primitive object={objet} position={[x, 0, z]} rotation-y={rotation} />
}

// Tête d'un pigeon : relevée ou en train de picorer (devant, près du sol).
function tete({ x, z, r }, picore) {
  const avant = picore ? 0.17 : 0.11
  return {
    p: [x + Math.cos(r) * avant, picore ? 0.05 : 0.18, z - Math.sin(r) * avant],
    s: 0.055,
  }
}

function Pigeons({ atelier }) {
  const { geo, mat } = atelier
  const invalidate = useThree((s) => s.invalidate)
  const tetes = useRef(null)
  const corps = useMemo(
    () => PIGEONS.map(({ x, z, r }) => ({ p: [x, 0.11, z], s: [0.13, 0.09, 0.09], r: [0, r, 0] })),
    [],
  )
  const depart = useMemo(() => PIGEONS.map((p, i) => tete(p, i % 2 === 0)), [])

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const picore = PIGEONS.map((_, i) => i % 2 === 0)
    const minuteur = setInterval(() => {
      const mesh = tetes.current
      if (!mesh) return
      const i = Math.floor(Math.random() * PIGEONS.length)
      picore[i] = !picore[i]
      placer(mesh, i, tete(PIGEONS[i], picore[i]))
      mesh.instanceMatrix.needsUpdate = true
      invalidate()
    }, PAS_PIGEONS)
    return () => clearInterval(minuteur)
  }, [invalidate])

  return (
    <>
      <Lot geometrie={geo.sphere} materiau={mat.pigeon} elements={corps} />
      <Lot geometrie={geo.sphere} materiau={mat.tetePigeon} elements={depart} maillageRef={tetes} />
    </>
  )
}

export default function Vie({ atelier }) {
  const { geo, mat } = atelier
  const valises = useMemo(() => {
    const parCouleur = {}
    for (const { x, z, l, h, p, couleur, y = 0 } of VALISES) {
      ;(parCouleur[couleur] ??= []).push({ p: [x, y + h / 2, z], s: [l, h, p], r: [0, 0.3, 0] })
    }
    return parCouleur
  }, [])
  const journal = VOYAGEURS.find((v) => v.journal)

  return (
    <>
      {VOYAGEURS.map((v) => (
        <Modele key={v.id} nom={v.modele} x={v.x} z={v.z} rotation={v.rotation} />
      ))}
      {PLANTES.map((p) => (
        <Modele key={p.x} nom="plante" x={p.x} z={p.z} />
      ))}
      {/* Le journal du lecteur, tenu devant lui */}
      <mesh
        geometry={geo.cube}
        material={mat.creme}
        position={[journal.x - 0.32, 1.12, journal.z]}
        rotation-z={0.25}
        scale={[0.03, 0.42, 0.56]}
      />
      {Object.entries(valises).map(([couleur, elements]) => (
        <Lot key={couleur} geometrie={geo.cube} materiau={mat[couleur]} elements={elements} />
      ))}
      <Pigeons atelier={atelier} />
    </>
  )
}
