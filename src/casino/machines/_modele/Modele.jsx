// Apparence 3D de la machine. Face avant tournée vers +z, posée au sol (y = 0), environ
// 1,5 m de large et 2,5 m de haut. Couleurs : uniquement via useCouleursCasino().
// Pour un vrai modèle : fichier .glb dans public/modeles/ chargé avec useGLTF (drei).
import { useCouleursCasino } from '../../useCouleursCasino'

export default function Modele({ actif, survol }) {
  const c = useCouleursCasino()
  const lueur = actif ? 0.9 : survol ? 0.5 : 0.1

  return (
    <mesh position={[0, 1, 0]}>
      <boxGeometry args={[1.2, 2, 0.8]} />
      <meshStandardMaterial color={c.bois} emissive={c.or} emissiveIntensity={lueur} />
    </mesh>
  )
}
