// Décor non jouable : machines à sous éteintes, tables, bar, accueil, coffre et personnages.
// Les machines à sous sont « instanciées » : une seule commande de dessin par pièce
// (socle, corps, écran…), quel que soit le nombre de machines. Rendu léger.
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D } from 'three'
import { useContenus } from '../i18n/contenus'
import Etiquette from './Etiquette'
import {
  ACCUEIL,
  BAR,
  COFFRE,
  LARGEUR_MACHINE,
  MACHINES_DECOR,
  PERSONNAGES,
  TABLES_BLACKJACK,
  TABLES_ROULETTE,
  TABLES_VIP,
  TABOURETS,
} from './plan'
import { useCouleursCasino } from './useCouleursCasino'

const objet = new Object3D()
const couleur = new Color()
const L = LARGEUR_MACHINE // largeur d'une machine à sous

const dimensions = ({ x1, x2, z1, z2 }) => ({
  cx: (x1 + x2) / 2,
  cz: (z1 + z2) / 2,
  lx: x2 - x1,
  lz: z2 - z1,
})

/**
 * Une pièce répétée sur chaque machine à sous de décor.
 * decalage : position de la pièce dans le repère de la machine (façade vers +z).
 * couleurs : liste de couleurs alternées d'une machine à l'autre (facultatif).
 */
function Piece({ dimensions: taille, decalage, couleurs, ...materiau }) {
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
      <boxGeometry args={taille} />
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

function MachinesASous() {
  const c = useCouleursCasino()
  const carrosseries = useMemo(() => [c.violet, c.rouge, c.bois, c.violet], [c])

  return (
    <group>
      <Piece dimensions={[L, 0.12, 0.95]} decalage={SOCLE} color={c.bois} roughness={0.8} />
      <Piece
        dimensions={[L - 0.08, 1.55, 0.85]}
        decalage={CORPS}
        couleurs={carrosseries}
        color="#ffffff"
        roughness={0.55}
      />
      {/* Écran éteint : c'est ce qui distingue le décor des machines jouables, allumées */}
      <Piece dimensions={[L - 0.25, 0.5, 0.02]} decalage={ECRAN} color={c.fond} roughness={0.3} />
      <Piece dimensions={[L - 0.15, 0.08, 0.3]} decalage={TABLETTE} color={c.metal} />
      <Piece
        dimensions={[L, 0.3, 0.9]}
        decalage={CHAPEAU}
        color={c.or}
        metalness={0.6}
        roughness={0.35}
      />
    </group>
  )
}

/** Table rectangulaire : pied, plateau en bois, tapis de jeu. */
function Table({ zone, tapis, hauteur = 0.85, children }) {
  const c = useCouleursCasino()
  const { cx, cz, lx, lz } = dimensions(zone)
  return (
    <group position={[cx, 0, cz]}>
      <mesh position-y={hauteur / 2}>
        <boxGeometry args={[lx * 0.5, hauteur, lz * 0.4]} />
        <meshStandardMaterial color={c.bois} roughness={0.8} />
      </mesh>
      <mesh position-y={hauteur}>
        <boxGeometry args={[lx, 0.1, lz]} />
        <meshStandardMaterial color={c.bois} roughness={0.7} />
      </mesh>
      <mesh position-y={hauteur + 0.06}>
        <boxGeometry args={[lx - 0.25, 0.02, lz - 0.25]} />
        <meshStandardMaterial color={tapis} roughness={0.95} />
      </mesh>
      {children}
    </group>
  )
}

/** Cylindre de roulette posé à l'ouest de la table. */
function Cylindre({ zone }) {
  const c = useCouleursCasino()
  const { lx } = dimensions(zone)
  return (
    <group position={[-lx / 2 + 0.6, 0.93, 0]}>
      <mesh>
        <cylinderGeometry args={[0.55, 0.5, 0.1, 32]} />
        <meshStandardMaterial color={c.bois} roughness={0.6} />
      </mesh>
      <mesh position-y={0.06}>
        <cylinderGeometry args={[0.45, 0.45, 0.03, 32]} />
        <meshStandardMaterial color={c.rouge} roughness={0.5} />
      </mesh>
      <mesh position-y={0.14}>
        <coneGeometry args={[0.1, 0.16, 16]} />
        <meshStandardMaterial color={c.or} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  )
}

/** Comptoir (bar, accueil, coffre) : un bloc avec un plateau doré. */
function Comptoir({ zone, teinte, hauteur = 1.1 }) {
  const c = useCouleursCasino()
  const { cx, cz, lx, lz } = dimensions(zone)
  return (
    <group position={[cx, 0, cz]}>
      <mesh position-y={hauteur / 2}>
        <boxGeometry args={[lx, hauteur, lz]} />
        <meshStandardMaterial color={teinte} roughness={0.6} />
      </mesh>
      <mesh position-y={hauteur + 0.04}>
        <boxGeometry args={[lx + 0.1, 0.08, lz + 0.1]} />
        <meshStandardMaterial color={c.or} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  )
}

/** Personnage : corps, tête, chapeau éventuel et son nom au-dessus. */
function Personnage({ nom, x, z, tenue, chapeau }) {
  const c = useCouleursCasino()
  const { lieu } = useContenus()
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.75}>
        <capsuleGeometry args={[0.28, 0.9, 6, 16]} />
        <meshStandardMaterial color={c[tenue]} roughness={0.7} />
      </mesh>
      <mesh position-y={1.62}>
        <sphereGeometry args={[0.2, 20, 20]} />
        <meshStandardMaterial color={c.creme} roughness={0.8} />
      </mesh>
      {chapeau && (
        <mesh position-y={1.82}>
          <cylinderGeometry args={[0.16, 0.18, 0.14, 16]} />
          <meshStandardMaterial color={c.fond} roughness={0.6} />
        </mesh>
      )}
      <Etiquette texte={lieu(nom).texte} position={[0, 2.35, 0]} hauteur={0.2} />
    </group>
  )
}

const milieu = (b) => (b.x1 + b.x2) / 2

export default function Decor() {
  const c = useCouleursCasino()
  const { lieu } = useContenus()
  return (
    <group>
      <MachinesASous />

      {TABLES_BLACKJACK.map((t, i) => (
        <Table key={`bj${i}`} zone={t} tapis={c.tapis} />
      ))}
      {TABLES_ROULETTE.map((t, i) => (
        <Table key={`ro${i}`} zone={t} tapis={c.tapis}>
          <Cylindre zone={t} />
        </Table>
      ))}
      {TABLES_VIP.map((t, i) => (
        <Table key={`vip${i}`} zone={t} tapis={c.rouge} />
      ))}

      <Comptoir zone={ACCUEIL} teinte={c.bois} />
      <Etiquette
        texte={lieu('Accueil').texte}
        position={[milieu(ACCUEIL), 3, (ACCUEIL.z1 + ACCUEIL.z2) / 2]}
      />

      <Comptoir zone={BAR} teinte={c.violet} />
      <Etiquette
        texte={lieu('Bar Lounge').texte}
        position={[milieu(BAR), 3, (BAR.z1 + BAR.z2) / 2]}
      />
      {TABOURETS.map(({ x, z }, i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position-y={0.35}>
            <cylinderGeometry args={[0.05, 0.08, 0.7, 10]} />
            <meshStandardMaterial color={c.metal} />
          </mesh>
          <mesh position-y={0.72}>
            <cylinderGeometry args={[0.22, 0.22, 0.08, 20]} />
            <meshStandardMaterial color={c.violet} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Coffre-fort du salon VIP, avec sa roue dorée */}
      <Comptoir zone={COFFRE} teinte={c.metal} hauteur={1.8} />
      <mesh position={[milieu(COFFRE), 1, COFFRE.z2 + 0.03]}>
        <torusGeometry args={[0.35, 0.05, 12, 32]} />
        <meshStandardMaterial color={c.or} metalness={0.8} roughness={0.25} />
      </mesh>

      {PERSONNAGES.map((p) => (
        <Personnage key={p.nom} {...p} />
      ))}
    </group>
  )
}
