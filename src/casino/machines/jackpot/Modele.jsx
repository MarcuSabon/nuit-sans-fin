import { useModele } from '../../modeles'
import { useCouleursCasino } from '../../useCouleursCasino'

// Bandit manchot low-poly (kit Kenney), coiffé d'un gyrophare doré : il brille plus fort
// quand on le vise (survol) ou qu'on y joue (actif).
export default function Modele({ actif, survol }) {
  const c = useCouleursCasino()
  const machine = useModele('machineASous')
  const lueur = actif ? 1.4 : survol ? 1 : 0.5

  return (
    <group>
      <primitive object={machine} />
      <mesh position={[0, 1.72, 0]}>
        <sphereGeometry args={[0.12, 16, 12]} />
        <meshStandardMaterial color={c.or} emissive={c.or} emissiveIntensity={lueur} />
      </mesh>
    </group>
  )
}
