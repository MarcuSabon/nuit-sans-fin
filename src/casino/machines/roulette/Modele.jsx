import { useCouleursCasino } from '../../useCouleursCasino'

// Table de roulette : pied en bois, plateau, cuvette rouge, moyeu doré, bille.
export default function Modele({ actif, survol }) {
  const c = useCouleursCasino()
  const lueur = actif ? 0.9 : survol ? 0.5 : 0.1

  return (
    <group>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.35, 0.5, 0.9, 24]} />
        <meshStandardMaterial color={c.bois} />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.95, 0.95, 0.12, 48]} />
        <meshStandardMaterial color={c.bois} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <cylinderGeometry args={[0.8, 0.7, 0.06, 48]} />
        <meshStandardMaterial color={c.rouge} emissive={c.rouge} emissiveIntensity={lueur * 0.4} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <coneGeometry args={[0.18, 0.25, 24]} />
        <meshStandardMaterial
          color={c.or}
          metalness={0.8}
          roughness={0.25}
          emissive={c.or}
          emissiveIntensity={lueur}
        />
      </mesh>
      <mesh position={[0.55, 1.1, 0.2]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
    </group>
  )
}
