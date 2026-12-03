import { useModele } from '../../modeles'
import { useCouleursCasino } from '../../useCouleursCasino'

// Roue de la fortune low-poly (kit Kenney), avec un repère doré qui brille quand on la vise.
export default function Modele({ actif, survol }) {
  const c = useCouleursCasino()
  const roue = useModele('roue')
  const lueur = actif ? 1.4 : survol ? 1 : 0.4

  return (
    <group>
      <primitive object={roue} />
      <mesh position={[0, 2.65, 0.1]}>
        <sphereGeometry args={[0.1, 16, 12]} />
        <meshStandardMaterial color={c.or} emissive={c.or} emissiveIntensity={lueur} />
      </mesh>
    </group>
  )
}
