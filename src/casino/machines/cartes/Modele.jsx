import { useCouleursCasino } from '../../useCouleursCasino'

// Table de jeu : plateau vert, cartes posées, pile de jetons.
export default function Modele({ actif, survol }) {
  const c = useCouleursCasino()
  const lueur = actif ? 0.9 : survol ? 0.5 : 0.1

  return (
    <group>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.3, 0.9, 0.3]} />
        <meshStandardMaterial color={c.bois} />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[2, 0.1, 1.2]} />
        <meshStandardMaterial color={c.bois} />
      </mesh>
      <mesh position={[0, 1.01, 0]}>
        <boxGeometry args={[1.85, 0.03, 1.05]} />
        <meshStandardMaterial color={c.tapis} emissive={c.tapis} emissiveIntensity={lueur * 0.3} />
      </mesh>
      {[-0.5, 0, 0.5].map((x, i) => (
        <mesh key={x} position={[x, 1.035, 0.15]} rotation-y={(i - 1) * 0.12}>
          <boxGeometry args={[0.32, 0.01, 0.46]} />
          <meshStandardMaterial
            color={c.creme}
            emissive={c.creme}
            emissiveIntensity={lueur * 0.3}
          />
        </mesh>
      ))}
      {[0, 1, 2, 3].map((n) => (
        <mesh key={n} position={[0.75, 1.04 + n * 0.035, -0.3]}>
          <cylinderGeometry args={[0.08, 0.08, 0.03, 24]} />
          <meshStandardMaterial color={n % 2 ? c.rouge : c.or} />
        </mesh>
      ))}
    </group>
  )
}
