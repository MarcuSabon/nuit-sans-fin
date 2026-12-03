// Affiches du Casino des Inventions sur la façade de la gare.
import { useEffect, useMemo } from 'react'
import { MeshStandardMaterial } from 'three'
import { INVENTIONS } from '../../../data/inventions'
import { inventionTraduite } from '../../../i18n/contenus'
import { AFFICHES, Z_FACADE as ZF } from '../plan'
import { textureAffiche } from '../textures'

/** Quatre inventions pour les affiches : les plus récentes du catalogue. */
function inventionsAffichees() {
  return [...INVENTIONS].sort((a, b) => b.annee - a.annee).slice(0, AFFICHES.length)
}

/** Affiches du Casino des Inventions : une invention du catalogue chacune, titre traduit. */
export default function Affiches({ c, atelier, t, langue }) {
  const materiaux = useMemo(
    () =>
      inventionsAffichees().map((inv) => {
        const traduite = inventionTraduite(inv, langue)
        const map = textureAffiche(c, {
          entete: t('affiche.entete'),
          nom: traduite.nom.texte,
          annee: traduite.annee,
          mention: inv.fiction ? t('affiche.futur') : t('affiche.salle'),
        })
        return new MeshStandardMaterial({
          map,
          emissiveMap: map,
          emissive: '#ffffff',
          emissiveIntensity: 0.35,
        })
      }),
    [c, t, langue],
  )
  useEffect(
    () => () =>
      materiaux.forEach((m) => {
        m.map.dispose()
        m.dispose()
      }),
    [materiaux],
  )
  return AFFICHES.map((x, i) => (
    <mesh
      key={x}
      geometry={atelier.geo.plan}
      material={materiaux[i]}
      position={[x, 1.95, ZF - 0.035]}
      rotation-y={Math.PI}
      scale={[1, 1.4, 1]}
    />
  ))
}
