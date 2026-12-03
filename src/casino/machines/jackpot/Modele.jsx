import { useCouleursCasino } from '../../useCouleursCasino'

// Bandit manchot : corps rouge, écran à trois rouleaux, fronton lumineux, levier.
export default function Modele({ actif, survol }) {
  const c = useCouleursCasino()
  const lueur = actif ? 1 : survol ? 0.6 : 0.2

  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.4, 0.1, 1]} />
        <meshStandardMaterial color={c.bois} />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <boxGeometry args={[1.2, 2, 0.9]} />
        <meshStandardMaterial color={c.rouge} metalness={0.3} roughness={0.45} />
      </mesh>
      {/* Écran et rouleaux */}
      <mesh position={[0, 1.45, 0.46]}>
        <boxGeometry args={[1, 0.55, 0.02]} />
        <meshStandardMaterial color={c.fond} />
      </mesh>
      {[-0.31, 0, 0.31].map((x) => (
        <mesh key={x} position={[x, 1.45, 0.475]}>
          <boxGeometry args={[0.27, 0.45, 0.02]} />
          <meshStandardMaterial
            color={c.creme}
            emissive={c.creme}
            emissiveIntensity={lueur * 0.3}
          />
        </mesh>
      ))}
      {/* Fronton */}
      <mesh position={[0, 2.25, 0]}>
        <boxGeometry args={[1.3, 0.35, 0.95]} />
        <meshStandardMaterial
          color={c.or}
          emissive={c.or}
          emissiveIntensity={lueur}
          metalness={0.6}
          roughness={0.3}
        />
      </mesh>
      {/* Levier */}
      <mesh position={[0.72, 1.3, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.8]} />
        <meshStandardMaterial color={c.metal} metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.72, 1.75, 0]}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial color={c.rouge} emissive={c.rouge} emissiveIntensity={lueur * 0.5} />
      </mesh>
    </group>
  )
}
