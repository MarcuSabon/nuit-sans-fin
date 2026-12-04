// Quai de Coquelles à la nuit tombante : une vraie gare (marquise, façade éclairée, horloge,
// tableau des départs, affiches du casino), la navette à quai, des voyageurs et des pigeons,
// trois personnages à qui parler et une ligne dorée jusqu'à la porte ouverte du wagon.
// Le visiteur y marche à la première personne avec les mêmes touches que dans le casino
// (intention() de deplacement.js) : c'est le tutoriel.
// Rendu à la demande, comme le casino : une image seulement quand quelque chose bouge.
// Décor : Gare.jsx, Navette.jsx, Paysage.jsx, Vie.jsx ; positions dans plan.js.
import { Suspense, useEffect, useMemo } from 'react'
import { BoxGeometry } from 'three'
import Etiquette from '../../casino/Etiquette'
import { useModele } from '../../casino/modeles'
import { useTraduction } from '../../i18n/useTraduction'
import { useAtelier } from './atelier'
import { useCouleursArrivee } from './couleurs'
import Gare from './Gare'
import Marcheur from './Marcheur'
import Navette from './Navette'
import Paysage from './Paysage'
import { CIBLES, DEPART_QUAI, LIGNE, OBSTACLES, QUAI } from './plan'
import { TEXTES_ARRIVEE } from './textes'
import { melange } from './textures'
import Vie from './Vie'

const RAYON = 0.4

// Sur le quai : on reste sur le quai et on glisse le long des obstacles ronds.
function corriger(_, { x, z }) {
  let p = {
    x: Math.min(QUAI.x2 - RAYON, Math.max(QUAI.x1 + RAYON, x)),
    z: Math.min(QUAI.z2 - RAYON, Math.max(QUAI.z1, z)),
  }
  for (const o of OBSTACLES) {
    const d = Math.hypot(p.x - o.x, p.z - o.z)
    const min = o.r + RAYON
    if (d < min && d > 0) p = { x: o.x + ((p.x - o.x) / d) * min, z: o.z + ((p.z - o.z) / d) * min }
  }
  return p
}

function Personnage({ modele, echelle, x, z, rotation }) {
  const objet = useModele(modele)
  return (
    <group position={[x, 0, z]} rotation-y={rotation} scale={echelle}>
      <primitive object={objet} />
    </group>
  )
}

export default function Quai({ onCible, bloque }) {
  const c = useCouleursArrivee()
  const { t, langue } = useTraduction(TEXTES_ARRIVEE)
  const atelier = useAtelier(c)
  const ligne = useMemo(() => new BoxGeometry(1, 0.01, 0.12), [])
  useEffect(() => () => ligne.dispose(), [ligne])
  // Brouillard léger, entre le violet du ciel et l'orangé du couchant : de la profondeur.
  const brume = useMemo(() => melange(c.ciel, c.couchant, 0.35), [c])

  return (
    <>
      <color attach="background" args={[c.ciel]} />
      <fog attach="fog" args={[brume, 30, 150]} />
      <hemisphereLight args={[melange(c.ciel, c.creme, 0.35), c.couchant, 0.75]} />
      <directionalLight position={[-30, 10, -25]} intensity={0.7} color={c.couchant} />

      <Paysage c={c} atelier={atelier} />
      <Gare c={c} atelier={atelier} t={t} langue={langue} />
      <Navette c={c} atelier={atelier} inscription={t('panneau.navette')} />

      {/* Ligne dorée jusqu'à la porte */}
      {LIGNE.slice(1).map((b, i) => {
        const a = LIGNE[i]
        const longueur = Math.hypot(b.x - a.x, b.z - a.z)
        return (
          <mesh
            key={i}
            geometry={ligne}
            position={[(a.x + b.x) / 2, 0.01, (a.z + b.z) / 2]}
            rotation-y={Math.atan2(b.z - a.z, b.x - a.x) * -1}
            scale-x={longueur + 0.12}
          >
            <meshStandardMaterial color={c.or} emissive={c.or} emissiveIntensity={0.6} />
          </mesh>
        )
      })}

      <Etiquette
        texte={t('panneau.quai')}
        position={[9, 4.4, 3.2]}
        hauteur={0.42}
        distanceCachee={0}
        distanceVisible={0.1}
      />
      {/* Texte court, devant la cabine : il ne traverse plus la façade. */}
      <Etiquette
        texte={t('panneau.douane')}
        position={[-3, 2.65, 4.75]}
        hauteur={0.28}
        distanceCachee={1.2}
        distanceVisible={2}
      />

      <Suspense fallback={null}>
        {CIBLES.filter((p) => p.modele).map((p) => (
          <Personnage key={p.id} {...p} />
        ))}
        <Vie atelier={atelier} />
      </Suspense>

      <Marcheur
        depart={DEPART_QUAI}
        corriger={corriger}
        cibles={CIBLES}
        onCible={onCible}
        bloque={bloque}
      />
    </>
  )
}
