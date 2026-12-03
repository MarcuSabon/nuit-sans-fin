// Objets identiques (même géométrie, même matériau) dessinés en un seul appel : instancing.
// Le quai en fait un usage massif : toutes les boîtes d'une même couleur (poutres, rails,
// cadres de fenêtres, pieds de bancs…) partagent une seule géométrie de cube unité, étirée
// par instance. C'est ce qui garde le quai sous 150 appels de dessin.
import { useLayoutEffect, useRef } from 'react'
import { placer } from './atelier'

/**
 * <Lot geometrie={cube} materiau={metal} elements={[{ p, s, r }, …]} />
 * `elements` doit être stable (useMemo) : les matrices sont calculées une seule fois.
 */
export default function Lot({ geometrie, materiau, elements, maillageRef }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    elements.forEach((e, i) => placer(mesh, i, e))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
    if (maillageRef) maillageRef.current = mesh
  }, [elements, maillageRef])
  if (!elements.length) return null
  return (
    <instancedMesh key={elements.length} ref={ref} args={[geometrie, materiau, elements.length]} />
  )
}
