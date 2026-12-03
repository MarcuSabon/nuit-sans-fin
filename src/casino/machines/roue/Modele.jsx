import { useCouleursCasino } from '../../useCouleursCasino'

// Roue de la fortune verticale sur un pied, avec un repère en haut.
export default function Modele({ actif, survol }) {
  const c = useCouleursCasino()
  const lueur = actif ? 0.9 : survol ? 0.5 : 0.15

  return (
    <group>
      <mesh position={[0, 0.8, -0.1]}>
        <cylinderGeometry args={[0.08, 0.12, 1.6, 16]} />
        <meshStandardMaterial color={c.bois} />
      </mesh>
      <mesh position={[0, 1.7, 0]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.85, 0.85, 0.08, 48]} />
        <meshStandardMaterial color={c.rouge} emissive={c.rouge} emissiveIntensity={lueur * 0.3} />
      </mesh>
      <mesh position={[0, 1.7, 0.05]}>
        <torusGeometry args={[0.85, 0.06, 12, 48]} />
        <meshStandardMaterial
          color={c.or}
          metalness={0.8}
          roughness={0.25}
          emissive={c.or}
          emissiveIntensity={lueur}
        />
      </mesh>
      {[0, 1, 2, 3].map((n) => (
        <mesh key={n} position={[0, 1.7, 0.06]} rotation-z={(n * Math.PI) / 4}>
          <boxGeometry args={[1.6, 0.04, 0.02]} />
          <meshStandardMaterial color={c.creme} />
        </mesh>
      ))}
      <mesh position={[0, 2.65, 0.05]} rotation-z={Math.PI}>
        <coneGeometry args={[0.1, 0.22, 16]} />
        <meshStandardMaterial color={c.or} emissive={c.or} emissiveIntensity={lueur} />
      </mesh>
    </group>
  )
}
