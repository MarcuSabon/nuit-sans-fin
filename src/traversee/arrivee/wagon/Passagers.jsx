// Passagers du wagon (modèles Kenney du casino) : silhouettes assises, la famille à la table
// de jeu, un passager debout dans le vestibule et le vendeur du chariot. Positions : ../plan.js.
import { useModele } from '../../../casino/modeles'
import { PASSAGERS } from '../plan'

function Passager({ modele, x, z, sens, assis, rotation, echelle = 1 }) {
  const objet = useModele(modele)
  // Assis : enfoncé dans le siège (les jambes passent sous le plancher, cachées).
  const y = assis ? -0.42 * echelle : 0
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
