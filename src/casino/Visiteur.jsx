// Le visiteur, vu à la première personne : la caméra est ses yeux.
// Clavier : ZQSD / flèches (voir deplacement.js). Souris ou doigt : glisser pour regarder.
// Rendu à la demande : on ne redemande une image que tant qu'une touche est enfoncée.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import {
  corrigerPosition,
  DEPART,
  HAUTEUR_YEUX,
  INCLINAISON_MAX,
  intention,
  machineRegardee,
  placeDevant,
  SENSIBILITE_SOURIS,
  TOUCHES_DEPLACEMENT,
  VITESSE,
  VITESSE_COURSE,
  VITESSE_ROTATION,
} from './deplacement'
import { MACHINES } from './machines/registre'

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

/** Glisser (souris ou doigt) sur la scène pour tourner le regard. */
function useRegardALaSouris(etat) {
  const { gl, invalidate } = useThree()

  useEffect(() => {
    const surface = gl.domElement
    let precedent = null

    function appui(e) {
      precedent = { x: e.clientX, y: e.clientY }
    }
    function glisse(e) {
      if (!precedent) return
      const e2 = etat.current
      e2.cap -= (e.clientX - precedent.x) * SENSIBILITE_SOURIS
      e2.inclinaison -= (e.clientY - precedent.y) * SENSIBILITE_SOURIS
      e2.inclinaison = Math.max(-INCLINAISON_MAX, Math.min(INCLINAISON_MAX, e2.inclinaison))
      precedent = { x: e.clientX, y: e.clientY }
      invalidate()
    }
    const relache = () => (precedent = null)

    surface.addEventListener('pointerdown', appui)
    window.addEventListener('pointermove', glisse)
    window.addEventListener('pointerup', relache)
    window.addEventListener('pointercancel', relache)
    return () => {
      surface.removeEventListener('pointerdown', appui)
      window.removeEventListener('pointermove', glisse)
      window.removeEventListener('pointerup', relache)
      window.removeEventListener('pointercancel', relache)
    }
  }, [gl, invalidate, etat])
}

export default function Visiteur({ focus, bloque, onRegardee }) {
  const invalidate = useThree((s) => s.invalidate)
  const enfoncees = useTouchesEnfoncees(bloque)
  const etat = useRef({ ...DEPART })
  const regardee = useRef(undefined)
  useRegardALaSouris(etat)

  // Machine choisie dans la liste (ou cliquée) : le visiteur s'y rend s'il ne la regarde pas déjà.
  useEffect(() => {
    const machine = MACHINES.find((m) => m.id === focus)
    const { x, z, cap } = etat.current
    if (!machine || machineRegardee(x, z, cap) === focus) return
    Object.assign(etat.current, placeDevant(machine))
    invalidate()
  }, [focus, invalidate])

  useFrame(({ camera }, delta) => {
    const e = etat.current
    // Après une pause du rendu, delta peut valoir plusieurs secondes : on le borne.
    const dt = Math.min(delta, 0.05)

    const { deplacement, rotation, course } = intention(enfoncees.current, e.cap)
    e.cap += rotation * VITESSE_ROTATION * dt
    if (deplacement) {
      const pas = (course ? VITESSE_COURSE : VITESSE) * dt
      Object.assign(e, corrigerPosition(e.x + deplacement.dx * pas, e.z + deplacement.dz * pas))
    }

    // La caméra regarde vers -z quand rotation.y = 0 : on ajoute un demi-tour au cap.
    camera.position.set(e.x, HAUTEUR_YEUX, e.z)
    camera.rotation.set(e.inclinaison, e.cap + Math.PI, 0, 'YXZ')

    const id = machineRegardee(e.x, e.z, e.cap)
    if (id !== regardee.current) {
      regardee.current = id
      onRegardee(id)
    }

    if (deplacement || rotation) invalidate()
  })

  return null
}
