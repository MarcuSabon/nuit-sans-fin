// Les salles du casino : sols, murs (avec portes), frises dorées, lumières.
// Tout est construit depuis plan.js. Formes simples = rendu léger.
import Etiquette from './Etiquette'
import { EPAISSEUR_MUR, HAUTEUR_MURS, MURS, PORTE, PORTES, SALLES } from './plan'
import { useCouleursCasino } from './useCouleursCasino'

// Couleur du sol de chaque salle (variables --casino-* uniquement).
const SOLS = { hall: 'tapis', blackjack: 'bois', roulette: 'rouge' }

function centre({ x1, x2, z1, z2 }) {
  return [(x1 + x2) / 2, (z1 + z2) / 2]
}

export default function Salle() {
  const c = useCouleursCasino()

  return (
    <group>
      {/* Lumière d'ambiance chaude et lumière principale */}
      <hemisphereLight args={[c.creme, c.fond, 0.9]} />
      <directionalLight position={[6, 12, 8]} intensity={1.2} color={c.creme} />

      {SALLES.map((salle) => {
        const [cx, cz] = centre(salle)
        const largeur = salle.x2 - salle.x1
        const profondeur = salle.z2 - salle.z1
        return (
          <group key={salle.id}>
            {/* Sol */}
            <mesh rotation-x={-Math.PI / 2} position={[cx, 0, cz]}>
              <planeGeometry args={[largeur, profondeur]} />
              <meshStandardMaterial color={c[SOLS[salle.id]]} roughness={0.95} />
            </mesh>
            {/* Plafond sombre, pour fermer la salle */}
            <mesh rotation-x={Math.PI / 2} position={[cx, HAUTEUR_MURS, cz]}>
              <planeGeometry args={[largeur, profondeur]} />
              <meshStandardMaterial color={c.fond} roughness={1} />
            </mesh>
            {/* Lustres : deux points lumineux dorés par salle */}
            {(salle.id === 'hall' ? [-5, 5] : [-3.5, 3.5]).map((dx) => (
              <group key={dx} position={[cx + dx, 4.8, cz]}>
                <pointLight intensity={salle.id === 'hall' ? 18 : 24} distance={18} color={c.or} />
                <mesh>
                  <sphereGeometry args={[0.35, 24, 24]} />
                  <meshStandardMaterial color={c.or} emissive={c.or} emissiveIntensity={0.8} />
                </mesh>
              </group>
            ))}
          </group>
        )
      })}

      {/* Murs, et frise dorée tout en haut */}
      {MURS.map((m, i) => {
        const [cx, cz] = centre(m)
        const lx = m.x2 - m.x1
        const lz = m.z2 - m.z1
        return (
          <group key={i} position={[cx, 0, cz]}>
            <mesh position-y={HAUTEUR_MURS / 2}>
              <boxGeometry args={[lx, HAUTEUR_MURS, lz]} />
              <meshStandardMaterial color={c.bois} roughness={0.8} />
            </mesh>
            <mesh position-y={HAUTEUR_MURS - 0.8}>
              <boxGeometry args={[lx + 0.04, 0.15, lz + 0.04]} />
              <meshStandardMaterial color={c.or} metalness={0.8} roughness={0.3} />
            </mesh>
          </group>
        )
      })}

      {/* Portes : linteau au-dessus du passage, cadre doré et enseigne */}
      {PORTES.map(({ x, nom }) => {
        const largeur = PORTE.z2 - PORTE.z1
        const z = (PORTE.z1 + PORTE.z2) / 2
        const hautLinteau = HAUTEUR_MURS - PORTE.hauteur
        return (
          <group key={x} position={[x, 0, z]}>
            <mesh position-y={PORTE.hauteur + hautLinteau / 2}>
              <boxGeometry args={[EPAISSEUR_MUR, hautLinteau, largeur]} />
              <meshStandardMaterial color={c.bois} roughness={0.8} />
            </mesh>
            <mesh position-y={PORTE.hauteur + 0.08}>
              <boxGeometry args={[EPAISSEUR_MUR + 0.1, 0.16, largeur + 0.2]} />
              <meshStandardMaterial color={c.or} metalness={0.8} roughness={0.3} />
            </mesh>
            {/* Enseigne, côté hall */}
            <Etiquette texte={nom} position={[x < 0 ? 0.3 : -0.3, PORTE.hauteur + 0.6, 0]} />
          </group>
        )
      })}
    </group>
  )
}
