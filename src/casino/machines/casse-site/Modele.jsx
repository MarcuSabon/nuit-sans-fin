import { LARGEUR_MACHINE } from '../../plan'
import { useCouleursCasino } from '../../useCouleursCasino'

export default function Modele({ actif, survol }) {
  const c = useCouleursCasino()

  return (
    <group scale={[LARGEUR_MACHINE / 1.45, 1, 1]}>
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[1.45, 2, 0.85]} />
        <meshStandardMaterial color={c.bois} />
      </mesh>
      <mesh position={[0, 1.48, 0.44]}>
        <boxGeometry args={[1.2, 0.8, 0.06]} />
        <meshStandardMaterial color={c.fond} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[((i % 4) - 1.5) * 0.26, 1.77 - Math.floor(i / 4) * 0.17, 0.49]}>
          <boxGeometry args={[0.22, 0.12, 0.05]} />
          <meshStandardMaterial
            color={c.or}
            emissive={c.or}
            emissiveIntensity={actif ? 0.9 : survol ? 0.5 : 0.1}
          />
        </mesh>
      ))}
      <mesh position={[0.05, 1.2, 0.49]}>
        <boxGeometry args={[0.4, 0.07, 0.05]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
    </group>
  )
}
