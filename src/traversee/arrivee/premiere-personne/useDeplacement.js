// Déplacement à la première personne pour l'arrivée en navette (quai et wagon), avec les
// mêmes touches que le casino (intention() de deplacement.js) :
//  - mode « marche » : ZQSD / flèches pour marcher et tourner, Maj pour courir, collisions
//    avec les zones marchables et les obstacles (collisions.js) ;
//  - mode « assis » : on ne bouge plus, les flèches tournent et inclinent le regard.
// Les flèches marchent toujours, même quand la souris n'est pas verrouillée ou qu'un bouton
// a le focus (seul Espace est laissé au bouton).
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import {
  INCLINAISON_MAX,
  intention,
  TOUCHES_DEPLACEMENT,
  VITESSE,
  VITESSE_COURSE,
  VITESSE_ROTATION,
} from '../../../casino/deplacement'
import { corriger } from './collisions'

export const RAYON_VISITEUR = 0.4

/** Touches enfoncées (ignorées quand `bloque`). */
function useTouches(bloque) {
  const invalidate = useThree((s) => s.invalidate)
  const enfoncees = useRef(new Set())
  useEffect(() => {
    const touches = enfoncees.current
    touches.clear()
    if (bloque) return undefined
    function appui(e) {
      if (!TOUCHES_DEPLACEMENT.has(e.code)) return
      if (e.target instanceof Element && e.target.closest('input, textarea')) return
      // Espace sur un bouton : on le laisse cliquer le bouton.
      if (e.code === 'Space' && e.target instanceof Element && e.target.closest('button, a')) return
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
      touches.add(e.code)
      invalidate()
    }
    const relache = (e) => touches.delete(e.code)
    const toutRelacher = () => touches.clear() // fenêtre quittée : pas de touche « collée »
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

/** Assis : les flèches tournent (← →) et inclinent (↑ ↓) le regard. Vrai si on a bougé. */
function regarderAssis(e, t, dt) {
  const tourne = t.has('ArrowLeft') - t.has('ArrowRight')
  const penche = t.has('ArrowUp') - t.has('ArrowDown')
  if (!tourne && !penche) return false
  e.cap += tourne * VITESSE_ROTATION * dt
  e.inclinaison = Math.max(
    -INCLINAISON_MAX,
    Math.min(INCLINAISON_MAX, e.inclinaison + penche * VITESSE_ROTATION * 0.5 * dt),
  )
  return true
}

/** Debout : marcher et tourner, avec les collisions. Vrai si on a bougé. */
function marcher(e, t, dt, zones, obstacles) {
  const { deplacement, rotation, course } = intention(t, e.cap)
  e.cap += rotation * VITESSE_ROTATION * dt
  if (deplacement) {
    const pas = (course ? VITESSE_COURSE : VITESSE) * dt
    const p = corriger(e.x + deplacement.dx * pas, e.z + deplacement.dz * pas, {
      zones,
      obstacles,
      rayon: RAYON_VISITEUR,
    })
    e.x = p.x
    e.z = p.z
  }
  return Boolean(deplacement || rotation)
}

/**
 * etat : ref { x, z, cap, inclinaison } modifiée sur place à chaque image.
 * mode : 'marche' | 'assis'. zones, obstacles : voir collisions.js.
 * onTouche() : le visiteur a utilisé le clavier pour bouger ou regarder.
 */
export function useDeplacement(etat, { mode = 'marche', bloque, zones, obstacles, onTouche }) {
  const invalidate = useThree((s) => s.invalidate)
  const touches = useTouches(bloque)
  const signaler = useRef(onTouche)
  useEffect(() => {
    signaler.current = onTouche
  })

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) // après une pause du rendu, delta peut être énorme
    const bouge =
      mode === 'assis'
        ? regarderAssis(etat.current, touches.current, dt)
        : marcher(etat.current, touches.current, dt, zones, obstacles)
    if (!bouge) return
    signaler.current?.()
    invalidate()
  })
}
