// Passagers du wagon (modèles Kenney du casino) : des voyageurs assis, la famille à la table
// de jeu, un passager debout dans le vestibule et le vendeur du chariot. Positions : ../plan.js.
// Assis : les hanches au niveau de l'assise, les jambes pivotées vers l'avant.
import { useLayoutEffect } from 'react'
import { useModele } from '../../../casino/modeles'
import { PASSAGERS } from '../plan'

const ASSISE = 0.52 // hauteur du dessus de l'assise
const HANCHES = 0.4 // hauteur des hanches d'un personnage debout (échelle 1)
const JAMBES = new Set(['leg-left', 'leg-right'])

function Passager({ modele, x, z, sens, assis, rotation, echelle = 1 }) {
  const objet = useModele(modele)
  // La copie est propre à ce passager : on peut plier ses jambes.
  useLayoutEffect(() => {
    if (!assis) return
    objet.traverse((o) => {
      if (JAMBES.has(o.name)) o.rotation.x = -Math.PI / 2
    })
  }, [objet, assis])
  const y = assis ? ASSISE - HANCHES * echelle : 0
  const r = assis ? (sens > 0 ? Math.PI / 2 : -Math.PI / 2) : rotation
  return (
    <group position={[x, y, z]} rotation-y={r} scale={echelle}>
      <primitive object={objet} />
    </group>
  )
}

export default function Passagers() {
  return PASSAGERS.map((p) => <Passager key={p.id} {...p} />)
}
