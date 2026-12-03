// L'avatar du visiteur (un jeton de casino qui roule) et la caméra qui le suit.
// Rendu à la demande : on ne redemande une image que tant qu'une touche est enfoncée
// ou que la caméra n'a pas fini de rejoindre l'avatar.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector3 } from 'three'
import {
  corrigerPosition,
  DEPART,
  direction,
  machineProche,
  placeDevant,
  RAYON_AVATAR,
  TOUCHES_DEPLACEMENT,
  VITESSE,
  VITESSE_COURSE,
} from './deplacement'
import { MACHINES } from './machines/registre'
import { useCouleursCasino } from './useCouleursCasino'

// Caméra au-dessus et derrière l'avatar, un peu décalée à gauche (la liste couvre le bord gauche).
const RECUL_CAMERA = new Vector3(-1, 4.5, 7.5)
const VISEE = new Vector3(-1, 0.8, -2)
const EPAISSEUR = 0.26

function estChampDeSaisie(cible) {
  return cible instanceof HTMLElement && cible.closest('input, textarea, select, [contenteditable]')
}

/** Touches de déplacement enfoncées (ignorées quand un jeu est ouvert ou qu'on écrit). */
function useTouchesEnfoncees(bloque) {
  const invalidate = useThree((s) => s.invalidate)
  const enfoncees = useRef(new Set())

  useEffect(() => {
    const touches = enfoncees.current
    touches.clear()
    if (bloque) return

    function appui(e) {
      if (!TOUCHES_DEPLACEMENT.has(e.code) || estChampDeSaisie(e.target)) return
      if (e.code.startsWith('Arrow')) e.preventDefault() // pas de défilement de la page
      touches.add(e.code)
      invalidate()
    }
    const relache = (e) => touches.delete(e.code)
    const toutRelacher = () => touches.clear() // fenêtre quittée : touches « collées » évitées

    window.addEventListener('keydown', appui)
    window.addEventListener('keyup', relache)
    window.addEventListener('blur', toutRelacher)
    return () => {
      window.removeEventListener('keydown', appui)
      window.removeEventListener('keyup', relache)
      window.removeEventListener('blur', toutRelacher)
    }
  }, [bloque, invalidate])

  return enfoncees
}

export default function Avatar({ focus, bloque, mouvementReduit, onProche }) {
  const c = useCouleursCasino()
  const enfoncees = useTouchesEnfoncees(bloque)
  const invalidate = useThree((s) => s.invalidate)
  const avatar = useRef(null)
  const jeton = useRef(null)
  const etat = useRef({ ...DEPART })
  const proche = useRef(undefined)
  const cible = useRef(new Vector3())
  const vise = useRef(new Vector3())

  // Machine choisie dans la liste (ou cliquée) : l'avatar s'y téléporte s'il en est loin.
  useEffect(() => {
    const machine = MACHINES.find((m) => m.id === focus)
    if (!machine || machineProche(etat.current.x, etat.current.z) === focus) return
    Object.assign(etat.current, placeDevant(machine))
    invalidate()
  }, [focus, invalidate])

  useFrame(({ camera }, delta) => {
    const e = etat.current
    // Après une pause du rendu, delta peut valoir plusieurs secondes : on le borne.
    const dt = Math.min(delta, 0.05)

    const dir = direction(enfoncees.current)
    if (dir) {
      const pas = (dir.course ? VITESSE_COURSE : VITESSE) * dt
      Object.assign(e, corrigerPosition(e.x + dir.dx * pas, e.z + dir.dz * pas))
      e.cap = Math.atan2(dir.dx, dir.dz)
      if (!mouvementReduit) jeton.current.rotation.x += pas / RAYON_AVATAR // il roule
    }
    avatar.current.position.set(e.x, RAYON_AVATAR, e.z)
    avatar.current.rotation.y = e.cap

    const id = machineProche(e.x, e.z)
    if (id !== proche.current) {
      proche.current = id
      onProche(id)
    }

    // Caméra : suit l'avatar en douceur (ou immédiatement si le mouvement est réduit).
    cible.current.set(e.x, 0, e.z).add(RECUL_CAMERA)
    vise.current.set(e.x, 0, e.z).add(VISEE)
    const lissage = mouvementReduit ? 1 : 1 - Math.exp(-6 * dt)
    camera.position.lerp(cible.current, lissage)
    camera.lookAt(vise.current)

    if (dir || camera.position.distanceToSquared(cible.current) > 1e-4) invalidate()
  })

  return (
    <group ref={avatar}>
      {/* Halo doré au sol : on repère son avatar d'un coup d'œil */}
      <mesh rotation-x={-Math.PI / 2} position-y={-RAYON_AVATAR + 0.01}>
        <ringGeometry args={[RAYON_AVATAR * 0.9, RAYON_AVATAR * 1.25, 40]} />
        <meshBasicMaterial color={c.or} transparent opacity={0.7} />
      </mesh>
      <group ref={jeton}>
        {/* Jeton posé sur la tranche : axe du cylindre horizontal */}
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[RAYON_AVATAR, RAYON_AVATAR, EPAISSEUR, 32]} />
          <meshStandardMaterial color={c.rouge} roughness={0.5} />
        </mesh>
        {/* Liserés dorés sur les deux faces */}
        {[-1, 1].map((cote) => (
          <mesh key={cote} position-x={(cote * EPAISSEUR) / 2} rotation-y={(cote * Math.PI) / 2}>
            <ringGeometry args={[RAYON_AVATAR * 0.55, RAYON_AVATAR * 0.75, 32]} />
            <meshStandardMaterial color={c.or} metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
