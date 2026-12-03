import { useCouleursCasino } from '../../useCouleursCasino'

// Un petit wagon de navette sur ses rails, devant le portail d'un tunnel.
// Face avant vers +z, posé au sol. Couleurs : uniquement via useCouleursCasino().
const RAILS = [-0.32, 0.32]
const ROUES = [-0.75, 0.75]

export default function Modele({ actif, survol }) {
  const c = useCouleursCasino()
  const lueur = actif ? 0.9 : survol ? 0.5 : 0.15

  return (
    // Réduit d'un quart : la navette est au premier plan, elle ne doit pas masquer la salle.
    <group scale={0.75}>
      {/* Portail du tunnel : deux piliers, un fronton, l'ouverture sombre */}
      <mesh position={[0, 1.1, -0.75]}>
        <boxGeometry args={[2.9, 2.2, 0.3]} />
        <meshStandardMaterial color={c.creme} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.85, -0.58]}>
        <boxGeometry args={[2.1, 1.7, 0.06]} />
        <meshStandardMaterial color={c.fond} />
      </mesh>
      <mesh position={[0, 2.28, -0.7]}>
        <boxGeometry args={[3.1, 0.18, 0.42]} />
        <meshStandardMaterial color={c.or} emissive={c.or} emissiveIntensity={lueur} />
      </mesh>

      {/* Rails et traverses */}
      {RAILS.map((z) => (
        <mesh key={z} position={[0, 0.04, z]}>
          <boxGeometry args={[3.2, 0.06, 0.06]} />
          <meshStandardMaterial color={c.metal} metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {[-1.3, -0.65, 0, 0.65, 1.3].map((x) => (
        <mesh key={x} position={[x, 0.015, 0]}>
          <boxGeometry args={[0.14, 0.03, 0.95]} />
          <meshStandardMaterial color={c.bois} />
        </mesh>
      ))}

      {/* Wagon */}
      <mesh position={[0, 0.72, 0]}>
        <boxGeometry args={[2.2, 0.95, 0.85]} />
        <meshStandardMaterial color={c.metal} metalness={0.4} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.5, 0.43]}>
        <boxGeometry args={[2.2, 0.1, 0.02]} />
        <meshStandardMaterial color={c.rouge} emissive={c.rouge} emissiveIntensity={lueur * 0.4} />
      </mesh>
      {[-0.65, 0, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.85, 0.43]}>
          <boxGeometry args={[0.45, 0.3, 0.02]} />
          <meshStandardMaterial
            color={c.creme}
            emissive={c.creme}
            emissiveIntensity={lueur * 0.5}
          />
        </mesh>
      ))}
      {ROUES.flatMap((x) =>
        RAILS.map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.16, z]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.13, 0.13, 0.08, 16]} />
            <meshStandardMaterial color={c.fond} />
          </mesh>
        )),
      )}
    </group>
  )
}
