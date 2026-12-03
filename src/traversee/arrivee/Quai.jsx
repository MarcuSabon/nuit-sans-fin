// Quai de Coquelles à la nuit tombante : la navette à l'arrêt (formes simples aux couleurs de
// la charte), lampadaires, bancs, horloge, panneau, trois personnages et une ligne dorée
// jusqu'à la porte ouverte du wagon. Le visiteur y marche à la première personne avec les
// mêmes touches que dans le casino (intention() de deplacement.js) : c'est le tutoriel.
// Rendu à la demande, comme le casino : une image seulement quand quelque chose bouge.
import { RoundedBox } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { BoxGeometry, CylinderGeometry } from 'three'
import {
  INCLINAISON_MAX,
  intention,
  SENSIBILITE_DOIGT,
  SENSIBILITE_SOURIS,
  TOUCHES_DEPLACEMENT,
  VITESSE,
  VITESSE_COURSE,
  VITESSE_ROTATION,
} from '../../casino/deplacement'
import Etiquette from '../../casino/Etiquette'
import { useModele } from '../../casino/modeles'
import { useCouleursArrivee } from './couleurs'
import { CHAMP, CIBLES, DEPART_QUAI, LIGNE, OBSTACLES, PORTEE, QUAI, Z_TRAIN } from './plan'

const HAUTEUR_YEUX = 1.6
const RAYON = 0.4

function corriger(x, z) {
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

function cibleRegardee(x, z, cap) {
  let meilleure = null
  let distanceMin = PORTEE
  for (const c of CIBLES) {
    const vx = c.x - x
    const vz = c.z - z
    const d = Math.hypot(vx, vz)
    const devant = d && (vx * Math.sin(cap) + vz * Math.cos(cap)) / d
    if (d < distanceMin && devant > CHAMP) {
      meilleure = c.id
      distanceMin = d
    }
  }
  return meilleure
}

/** Le visiteur à pied : clavier (mêmes touches que le casino), souris verrouillée, doigt. */
function Marcheur({ onCible, bloque }) {
  const { camera, gl, invalidate } = useThree()
  const etat = useRef({ ...DEPART_QUAI })
  const touches = useRef(new Set())
  const cible = useRef(undefined)
  const signaler = useRef(onCible)
  useEffect(() => {
    signaler.current = onCible
  })

  useEffect(() => {
    const enfoncees = touches.current
    enfoncees.clear()
    if (bloque) return undefined
    function appui(e) {
      if (!TOUCHES_DEPLACEMENT.has(e.code)) return
      // Espace ou Entrée sur un bouton : on le laisse cliquer le bouton.
      if (e.target instanceof Element && e.target.closest('button, a, input, textarea')) return
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
      enfoncees.add(e.code)
      invalidate()
    }
    const relache = (e) => enfoncees.delete(e.code)
    const toutRelacher = () => enfoncees.clear()
    window.addEventListener('keydown', appui)
    window.addEventListener('keyup', relache)
    window.addEventListener('blur', toutRelacher)
    return () => {
      window.removeEventListener('keydown', appui)
      window.removeEventListener('keyup', relache)
      window.removeEventListener('blur', toutRelacher)
    }
  }, [bloque, invalidate])

  // Regard : souris verrouillée (clic sur la scène) ou glissé du doigt.
  useEffect(() => {
    const surface = gl.domElement
    const verrouille = () => document.pointerLockElement === surface
    let doigt = null
    function tourner(dx, dy, sensibilite) {
      const e = etat.current
      e.cap -= dx * sensibilite
      e.inclinaison = Math.max(
        -INCLINAISON_MAX,
        Math.min(INCLINAISON_MAX, e.inclinaison - dy * sensibilite),
      )
      invalidate()
    }
    const clic = () => {
      if (!verrouille()) Promise.resolve(surface.requestPointerLock?.()).catch(() => {})
    }
    const souris = (e) => verrouille() && tourner(e.movementX, e.movementY, SENSIBILITE_SOURIS)
    const pose = (e) => {
      if (e.pointerType === 'touch') doigt = { x: e.clientX, y: e.clientY }
    }
    const glisse = (e) => {
      if (e.pointerType !== 'touch' || !doigt) return
      tourner(e.clientX - doigt.x, e.clientY - doigt.y, SENSIBILITE_DOIGT)
      doigt = { x: e.clientX, y: e.clientY }
    }
    const leve = () => (doigt = null)
    surface.addEventListener('click', clic)
    surface.addEventListener('pointerdown', pose)
    window.addEventListener('pointermove', glisse)
    window.addEventListener('pointerup', leve)
    document.addEventListener('mousemove', souris)
    return () => {
      surface.removeEventListener('click', clic)
      surface.removeEventListener('pointerdown', pose)
      window.removeEventListener('pointermove', glisse)
      window.removeEventListener('pointerup', leve)
      document.removeEventListener('mousemove', souris)
      if (verrouille()) document.exitPointerLock()
    }
  }, [gl, invalidate])

  useFrame((_, delta) => {
    const e = etat.current
    const dt = Math.min(delta, 0.05)
    const { deplacement, rotation, course } = intention(touches.current, e.cap)
    e.cap += rotation * VITESSE_ROTATION * dt
    if (deplacement) {
      const pas = (course ? VITESSE_COURSE : VITESSE) * dt
      Object.assign(e, corriger(e.x + deplacement.dx * pas, e.z + deplacement.dz * pas))
    }
    camera.position.set(e.x, HAUTEUR_YEUX, e.z)
    camera.rotation.set(e.inclinaison, e.cap + Math.PI, 0, 'YXZ')
    const id = cibleRegardee(e.x, e.z, e.cap)
    if (id !== cible.current) {
      cible.current = id
      signaler.current(id)
    }
    if (deplacement || rotation) invalidate()
  })

  return null
}

function Personnage({ modele, echelle, x, z, rotation }) {
  const objet = useModele(modele)
  return (
    <group position={[x, 0, z]} rotation-y={rotation} scale={echelle}>
      <primitive object={objet} />
    </group>
  )
}

// Un wagon de la navette : caisse arrondie, bande rouge, fenêtres éclairées.
function Wagon({ x, c, porte = false }) {
  return (
    <group position={[x, 0, Z_TRAIN]}>
      <RoundedBox args={[9.6, 3.2, 3]} radius={0.55} smoothness={3} position-y={1.2}>
        <meshStandardMaterial color={c.creme} roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0.35, 1.51]}>
        <boxGeometry args={[9.2, 0.25, 0.02]} />
        <meshStandardMaterial color={c.rouge} />
      </mesh>
      {[-3.4, -1.7, 1.7, 3.4].map((fx) => (
        <mesh key={fx} position={[fx, 1.75, 1.51]}>
          <boxGeometry args={[1.2, 0.7, 0.02]} />
          <meshStandardMaterial color={c.or} emissive={c.or} emissiveIntensity={0.9} />
        </mesh>
      ))}
      {porte ? (
        <group position={[0, 0, 1.5]}>
          {/* Porte ouverte : intérieur éclairé, cadre doré */}
          <mesh position={[0, 1.05, 0.02]}>
            <boxGeometry args={[1.3, 2.1, 0.02]} />
            <meshStandardMaterial color={c.couchant} emissive={c.or} emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0, 2.15, 0.03]}>
            <boxGeometry args={[1.5, 0.1, 0.04]} />
            <meshStandardMaterial color={c.or} metalness={0.6} roughness={0.3} />
          </mesh>
          <pointLight position={[0, 1.5, 0.8]} intensity={4} distance={5} color={c.or} />
        </group>
      ) : (
        <mesh position={[0, 1.05, 1.51]}>
          <boxGeometry args={[1.2, 2, 0.02]} />
          <meshStandardMaterial color={c.metal} />
        </mesh>
      )}
    </group>
  )
}

function Lampadaire({ x, c, geometries }) {
  return (
    <group position={[x, 0, 5.5]}>
      <mesh geometry={geometries.poteau} position-y={1.75}>
        <meshStandardMaterial color={c.metal} />
      </mesh>
      <mesh position={[0, 3.55, 0]}>
        <sphereGeometry args={[0.22, 16, 12]} />
        <meshStandardMaterial color={c.creme} emissive={c.or} emissiveIntensity={1.2} />
      </mesh>
    </group>
  )
}

function Banc({ x, c, geometries }) {
  return (
    <group position={[x, 0, 5.3]}>
      <mesh geometry={geometries.assise} position-y={0.45}>
        <meshStandardMaterial color={c.bois} />
      </mesh>
      <mesh geometry={geometries.dossier} position={[0, 0.8, 0.25]}>
        <meshStandardMaterial color={c.bois} />
      </mesh>
    </group>
  )
}

// Horloge du quai : 18 h 52, l'heure du départ.
function Horloge({ c }) {
  return (
    <group position={[2.2, 0, 5.5]}>
      <mesh position-y={1.6}>
        <cylinderGeometry args={[0.06, 0.06, 3.2, 8]} />
        <meshStandardMaterial color={c.metal} />
      </mesh>
      <group position={[0, 3.4, 0]} rotation-x={Math.PI / 2}>
        <mesh>
          <cylinderGeometry args={[0.5, 0.5, 0.12, 32]} />
          <meshStandardMaterial color={c.creme} emissive={c.creme} emissiveIntensity={0.3} />
        </mesh>
        {/* Aiguilles, côté quai (-y local = vers le visiteur) */}
        <mesh position={[0.06, -0.07, 0.15]} rotation-y={-0.45}>
          <boxGeometry args={[0.04, 0.02, 0.32]} />
          <meshStandardMaterial color={c.fond} />
        </mesh>
        <mesh position={[-0.08, -0.07, -0.1]} rotation-y={0.45}>
          <boxGeometry args={[0.05, 0.02, 0.24]} />
          <meshStandardMaterial color={c.fond} />
        </mesh>
      </group>
    </group>
  )
}

export default function Quai({ onCible, bloque }) {
  const c = useCouleursArrivee()
  // Géométries partagées par les objets répétés.
  const geometries = useMemo(
    () => ({
      poteau: new CylinderGeometry(0.07, 0.09, 3.5, 8),
      assise: new BoxGeometry(1.8, 0.1, 0.5),
      dossier: new BoxGeometry(1.8, 0.5, 0.08),
      ligne: new BoxGeometry(1, 0.01, 0.12),
    }),
    [],
  )
  useEffect(() => () => Object.values(geometries).forEach((g) => g.dispose()), [geometries])

  return (
    <>
      <color attach="background" args={[c.ciel]} />
      <fog attach="fog" args={[c.ciel, 18, 60]} />
      <hemisphereLight args={[c.couchant, c.ciel, 0.9]} />
      <directionalLight position={[-10, 6, -20]} intensity={0.9} color={c.couchant} />
      <pointLight position={[-6, 3.4, 4.6]} intensity={10} distance={12} color={c.or} />
      <pointLight position={[2.2, 3.4, 4.6]} intensity={10} distance={12} color={c.or} />
      <pointLight position={[9, 3.4, 4.6]} intensity={10} distance={12} color={c.or} />

      {/* Couchant derrière la navette */}
      <mesh position={[0, 4, -45]}>
        <planeGeometry args={[200, 10]} />
        <meshBasicMaterial color={c.couchant} fog={false} />
      </mesh>

      {/* Quai, voies, mur du fond */}
      <mesh position={[0, -0.25, 3]}>
        <boxGeometry args={[34, 0.5, 6]} />
        <meshStandardMaterial color={c.quai} roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.01, 0.12]}>
        <boxGeometry args={[34, 0.02, 0.2]} />
        <meshStandardMaterial color={c.or} />
      </mesh>
      <mesh position={[0, -1, -2]}>
        <boxGeometry args={[60, 0.4, 5]} />
        <meshStandardMaterial color={c.tunnel} />
      </mesh>
      <mesh position={[0, 1.4, 6.2]}>
        <boxGeometry args={[34, 3.4, 0.3]} />
        <meshStandardMaterial color={c.bois} roughness={0.9} />
      </mesh>

      {/* La navette : trois wagons, la porte ouverte au milieu */}
      <group>
        <Wagon x={-10} c={c} />
        <Wagon x={0} c={c} porte />
        <Wagon x={10} c={c} />
      </group>

      {/* Ligne dorée jusqu'à la porte */}
      {LIGNE.slice(1).map((b, i) => {
        const a = LIGNE[i]
        const longueur = Math.hypot(b.x - a.x, b.z - a.z)
        return (
          <mesh
            key={i}
            geometry={geometries.ligne}
            position={[(a.x + b.x) / 2, 0.01, (a.z + b.z) / 2]}
            rotation-y={Math.atan2(b.z - a.z, b.x - a.x) * -1}
            scale-x={longueur + 0.12}
          >
            <meshStandardMaterial color={c.or} emissive={c.or} emissiveIntensity={0.6} />
          </mesh>
        )
      })}

      {[-14, -6, 9].map((x) => (
        <Lampadaire key={x} x={x} c={c} geometries={geometries} />
      ))}
      {[-10.5, 7, 11].map((x) => (
        <Banc key={x} x={x} c={c} geometries={geometries} />
      ))}
      <Horloge c={c} />

      {/* Cabine du contrôle britannique */}
      <mesh position={[-3, 1.1, 5.8]}>
        <boxGeometry args={[1.8, 2.2, 0.6]} />
        <meshStandardMaterial color={c.metal} />
      </mesh>

      <Etiquette
        texte="Coquelles → Folkestone"
        position={[-5.5, 4.1, 5.9]}
        hauteur={0.42}
        distanceCachee={0}
        distanceVisible={0.1}
      />
      <Etiquette
        texte="UK Border · Contrôle"
        position={[-3, 2.6, 5.4]}
        hauteur={0.28}
        distanceCachee={1.2}
        distanceVisible={2}
      />

      <Suspense fallback={null}>
        {CIBLES.filter((p) => p.modele).map((p) => (
          <Personnage key={p.id} {...p} />
        ))}
        {/* La valise de l'enfant */}
        <mesh position={[5.1, 0.3, 4.5]}>
          <boxGeometry args={[0.45, 0.6, 0.25]} />
          <meshStandardMaterial color={c.rouge} />
        </mesh>
      </Suspense>

      <Marcheur onCible={onCible} bloque={bloque} />
    </>
  )
}
