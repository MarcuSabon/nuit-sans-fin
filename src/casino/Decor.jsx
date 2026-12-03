// Décor non jouable : rangées de machines à sous éteintes, tables de blackjack et de roulette.
// Les machines à sous sont « instanciées » : une seule commande de dessin par pièce
// (socle, corps, écran…), quel que soit le nombre de machines. Rendu léger.
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D } from 'three'
import { MACHINES_DECOR, TABLES_BLACKJACK, TABLES_ROULETTE } from './plan'
import { useCouleursCasino } from './useCouleursCasino'

const objet = new Object3D()
const couleur = new Color()

/**
 * Une pièce répétée sur chaque machine de décor.
 * decalage : position de la pièce dans le repère de la machine (façade vers +z).
 * couleurs : liste de couleurs alternées d'une machine à l'autre (facultatif).
 */
function Piece({ dimensions, decalage, couleurs, ...materiau }) {
  const maillage = useRef(null)

  useLayoutEffect(() => {
    const m = maillage.current
    MACHINES_DECOR.forEach(({ x, z, rotation }, i) => {
      objet.position.set(x, 0, z)
      objet.rotation.set(0, rotation, 0)
      objet.translateX(decalage[0])
      objet.translateY(decalage[1])
      objet.translateZ(decalage[2])
      objet.updateMatrix()
      m.setMatrixAt(i, objet.matrix)
      if (couleurs) m.setColorAt(i, couleur.set(couleurs[i % couleurs.length]))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [decalage, couleurs])

  return (
    <instancedMesh ref={maillage} args={[undefined, undefined, MACHINES_DECOR.length]}>
      <boxGeometry args={dimensions} />
      <meshStandardMaterial {...materiau} />
    </instancedMesh>
  )
}

// Positions des pièces, définies une fois (références stables pour les effets).
const SOCLE = [0, 0.06, 0]
const CORPS = [0, 0.9, 0]
const ECRAN = [0, 1.22, 0.43]
const TABLETTE = [0, 0.72, 0.5]
const CHAPEAU = [0, 1.83, 0]

function RangeesDeMachines() {
  const c = useCouleursCasino()
  // Couleurs alternées des carrosseries (lues une fois dans la charte).
  const carrosseries = useMemo(() => [c.rouge, c.bois, c.rouge, c.neon], [c])

  return (
    <group>
      <Piece dimensions={[1.3, 0.12, 0.95]} decalage={SOCLE} color={c.bois} roughness={0.8} />
      <Piece
        dimensions={[1.15, 1.55, 0.85]}
        decalage={CORPS}
        couleurs={carrosseries}
        color="#ffffff"
        roughness={0.55}
      />
      {/* Écran éteint : c'est ce qui distingue le décor des machines jouables, allumées */}
      <Piece dimensions={[0.9, 0.5, 0.02]} decalage={ECRAN} color={c.fond} roughness={0.3} />
      <Piece dimensions={[1, 0.08, 0.3]} decalage={TABLETTE} color={c.metal} roughness={0.4} />
      <Piece
        dimensions={[1.2, 0.3, 0.9]}
        decalage={CHAPEAU}
        color={c.or}
        metalness={0.6}
        roughness={0.35}
      />
    </group>
  )
}

function TableBlackjack({ x, z, rotation }) {
  const c = useCouleursCasino()
  return (
    <group position={[x, 0, z]} rotation-y={rotation}>
      <mesh position-y={0.4}>
        <cylinderGeometry args={[0.25, 0.35, 0.8, 16]} />
        <meshStandardMaterial color={c.bois} roughness={0.8} />
      </mesh>
      {/* Plateau en demi-lune, tapis vert bordé de bois */}
      <mesh position-y={0.84}>
        <cylinderGeometry args={[1.1, 1.1, 0.08, 32, 1, false, -Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color={c.bois} roughness={0.7} />
      </mesh>
      <mesh position-y={0.885}>
        <cylinderGeometry args={[0.98, 0.98, 0.02, 32, 1, false, -Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color={c.tapis} roughness={0.95} />
      </mesh>
    </group>
  )
}

function TableRoulette({ x, z }) {
  const c = useCouleursCasino()
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.4}>
        <cylinderGeometry args={[0.3, 0.45, 0.8, 16]} />
        <meshStandardMaterial color={c.bois} roughness={0.8} />
      </mesh>
      <mesh position-y={0.86}>
        <cylinderGeometry args={[1, 1, 0.12, 40]} />
        <meshStandardMaterial color={c.bois} roughness={0.7} />
      </mesh>
      <mesh position-y={0.93}>
        <cylinderGeometry args={[0.8, 0.7, 0.05, 40]} />
        <meshStandardMaterial color={c.rouge} roughness={0.5} />
      </mesh>
      <mesh position-y={1.05}>
        <coneGeometry args={[0.15, 0.22, 20]} />
        <meshStandardMaterial color={c.or} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  )
}

export default function Decor() {
  return (
    <group>
      <RangeesDeMachines />
      {TABLES_BLACKJACK.map((t) => (
        <TableBlackjack key={`${t.x},${t.z}`} {...t} />
      ))}
      {TABLES_ROULETTE.map((t) => (
        <TableRoulette key={`${t.x},${t.z}`} {...t} />
      ))}
    </group>
  )
}
