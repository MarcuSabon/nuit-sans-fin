// Horloge de la façade de la gare : aiguilles à l'heure réelle.
import { useEffect, useMemo, useState } from 'react'
import { useLiberer } from '../atelier'
import { HORLOGE, Z_FACADE as ZF } from '../plan'
import { textureCadran } from '../textures'

/** Horloge de la façade : aiguilles à l'heure réelle, mises à jour toutes les 20 s. */
export default function Horloge({ c, atelier }) {
  const [maintenant, setMaintenant] = useState(() => new Date())
  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(new Date()), 20_000)
    return () => clearInterval(minuteur)
  }, [])
  const cadran = useMemo(() => textureCadran(c), [c])
  useLiberer(cadran)
  const minutes = maintenant.getMinutes() + maintenant.getSeconds() / 60
  const heures = (maintenant.getHours() % 12) + minutes / 60
  const { geo, mat } = atelier
  return (
    // Tourné vers le quai (-z) : +x local est alors la droite de qui regarde l'horloge.
    <group position={[HORLOGE.x, HORLOGE.y, ZF - 0.08]} rotation-y={Math.PI}>
      <mesh scale={0.82}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial
          map={cadran}
          emissiveMap={cadran}
          emissive="#ffffff"
          emissiveIntensity={0.45}
        />
      </mesh>
      <group rotation-z={(-heures * Math.PI) / 6}>
        <mesh
          geometry={geo.cube}
          material={mat.sombre}
          position={[0, 0.2, 0.02]}
          scale={[0.07, 0.46, 0.02]}
        />
      </group>
      <group rotation-z={(-minutes * Math.PI) / 30}>
        <mesh
          geometry={geo.cube}
          material={mat.sombre}
          position={[0, 0.3, 0.035]}
          scale={[0.045, 0.66, 0.02]}
        />
      </group>
      <mesh geometry={geo.sphere} material={mat.or} position-z={0.04} scale={[0.06, 0.06, 0.02]} />
    </group>
  )
}
