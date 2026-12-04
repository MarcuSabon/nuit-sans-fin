// Le visiteur à pied pendant l'arrivée (quai, puis à bord de la navette) : mêmes touches que
// le casino (intention() de deplacement.js), souris verrouillée par un clic, glissé du doigt.
// Chaque scène fournit son départ, sa règle de collision et ce qu'on peut viser avec F.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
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
import { CHAMP, PORTEE } from './plan'

const HAUTEUR_YEUX = 1.6

/** La cible la plus proche devant le visiteur, à portée ; null sinon. */
function cibleRegardee(cibles, x, z, cap) {
  let meilleure = null
  let distanceMin = PORTEE
  for (const c of cibles) {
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

/**
 * depart : { x, z, cap, inclinaison } ; corriger(ancien, voulu) → position permise ;
 * cibles : [{ id, x, z }] ; onCible(id | null) ; onPosition(x, z) à chaque pas ;
 * secousse : ref d'un nombre (décalage vertical de la caméra, train qui démarre).
 */
export default function Marcheur({
  depart,
  corriger,
  cibles,
  onCible,
  onPosition,
  bloque,
  secousse,
}) {
  const { camera, gl, invalidate } = useThree()
  const etat = useRef({ ...depart })
  const touches = useRef(new Set())
  const cible = useRef(undefined)
  const rappels = useRef({ onCible, onPosition })
  useEffect(() => {
    rappels.current = { onCible, onPosition }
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
    }
  }, [gl, invalidate])

  useFrame((_, delta) => {
    const e = etat.current
    const dt = Math.min(delta, 0.05)
    const { deplacement, rotation, course } = intention(touches.current, e.cap)
    e.cap += rotation * VITESSE_ROTATION * dt
    if (deplacement) {
      const pas = (course ? VITESSE_COURSE : VITESSE) * dt
      Object.assign(
        e,
        corriger(e, { x: e.x + deplacement.dx * pas, z: e.z + deplacement.dz * pas }),
      )
      rappels.current.onPosition?.(e.x, e.z)
    }
    const s = secousse?.current ?? 0
    camera.position.set(e.x, HAUTEUR_YEUX + s, e.z)
    camera.rotation.set(e.inclinaison, e.cap + Math.PI, s * 0.5, 'YXZ')
    const id = cibleRegardee(cibles, e.x, e.z, e.cap)
    if (id !== cible.current) {
      cible.current = id
      rappels.current.onCible(id)
    }
    if (deplacement || rotation) invalidate()
  })

  return null
}
