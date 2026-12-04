// Tableau des départs suspendu au-dessus du quai, façon palettes.
import { useEffect, useMemo, useState } from 'react'
import { useLiberer } from '../atelier'
import { TABLEAU } from '../plan'
import { TEXTES_ARRIVEE } from '../textes'
import { textureTableau } from '../textures'

const BASCULE_TABLEAU = 10_000 // une ligne du tableau change de langue toutes les 10 s

/** Tableau des départs façon palettes : une ligne bascule FR ↔ EN toutes les 10 s. */
export default function TableauDeparts({ c, langue }) {
  const [anglais, setAnglais] = useState(langue === 'en')
  useEffect(() => {
    const minuteur = setInterval(() => setAnglais((a) => !a), BASCULE_TABLEAU)
    return () => clearInterval(minuteur)
  }, [])
  // Une texture neuve à chaque bascule (toutes les 10 s) : l'ancienne est libérée.
  // Le tableau bascule seul entre les deux langues, quelle que soit celle de l'interface.
  const l = TEXTES_ARRIVEE[anglais ? 'en' : 'fr']
  const texture = useMemo(
    () =>
      textureTableau({
        ...c,
        titre: l['tableau.titre'],
        lignes: [
          [
            { texte: '22:47', largeur: 92 },
            { texte: 'FOLKESTONE', largeur: 206 },
            { texte: l['tableau.aLHeure'], largeur: 168, couleur: c.or },
          ],
          [
            { texte: '22:52', largeur: 92 },
            { texte: l['tableau.casino'], largeur: 206 },
            { texte: l['tableau.voie'], largeur: 168, couleur: c.or },
          ],
        ],
      }),
    [l, c],
  )
  useLiberer(texture)
  const { x, y, z } = TABLEAU
  return (
    <group position={[x, y, z]}>
      {/* Une face vers le visiteur qui arrive (-x), l'autre vers le bout du quai. */}
      {[-1, 1].map((cote) => (
        <mesh
          key={cote}
          position-x={cote * 0.075}
          rotation-y={(cote * Math.PI) / 2}
          scale={[2.6, 0.975, 1]}
        >
          <planeGeometry />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
