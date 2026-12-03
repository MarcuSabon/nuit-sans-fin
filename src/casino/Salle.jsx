// La salle du casino : sol, murs, frise dorée, lumières. Formes simples = rendu léger.
import { useCouleursCasino } from './useCouleursCasino'

export const LARGEUR = 26
export const PROFONDEUR = 20
const HAUTEUR = 6

export default function Salle() {
  const c = useCouleursCasino()

  return (
    <group>
      {/* Lumières : une ambiance chaude, une lumière principale, deux lustres */}
      <hemisphereLight args={[c.creme, c.fond, 0.9]} />
      <directionalLight position={[6, 10, 8]} intensity={1.4} color={c.creme} />
      <pointLight position={[-5, 4.5, 0]} intensity={18} color={c.or} />
      <pointLight position={[5, 4.5, 0]} intensity={18} color={c.or} />

      {/* Sol : moquette de casino */}
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[LARGEUR, PROFONDEUR]} />
        <meshStandardMaterial color={c.tapis} roughness={0.95} />
      </mesh>

      {/* Murs (fond et côtés) */}
      <mesh position={[0, HAUTEUR / 2, -PROFONDEUR / 2]}>
        <boxGeometry args={[LARGEUR, HAUTEUR, 0.2]} />
        <meshStandardMaterial color={c.bois} roughness={0.8} />
      </mesh>
      {[-1, 1].map((cote) => (
        <mesh key={cote} position={[(cote * LARGEUR) / 2, HAUTEUR / 2, 0]}>
          <boxGeometry args={[0.2, HAUTEUR, PROFONDEUR]} />
          <meshStandardMaterial color={c.bois} roughness={0.8} />
        </mesh>
      ))}

      {/* Frise dorée en haut du mur du fond */}
      <mesh position={[0, HAUTEUR - 0.8, -PROFONDEUR / 2 + 0.15]}>
        <boxGeometry args={[LARGEUR, 0.15, 0.1]} />
        <meshStandardMaterial color={c.or} metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Lustres */}
      {[-5, 5].map((x) => (
        <mesh key={x} position={[x, 5, 0]}>
          <sphereGeometry args={[0.35, 24, 24]} />
          <meshStandardMaterial color={c.or} emissive={c.or} emissiveIntensity={0.8} />
        </mesh>
      ))}
    </group>
  )
}
