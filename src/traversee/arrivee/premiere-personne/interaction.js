// Système d'interaction de l'arrivée en navette : « la cible la plus proche dans le champ de
// vision », la touche F (ou Entrée sur la scène), et la bulle « F : … » (BulleInteraction.jsx).
// Sert pour les personnages, les portes et les objets du wagon.
import { useFrame } from '@react-three/fiber'
import { useEffect, useEffectEvent, useRef } from 'react'

export const PORTEE = 2.6 // mètres
export const CHAMP = Math.cos((55 * Math.PI) / 180) // la cible doit être devant soi

/**
 * Identifiant de la cible proche ET devant le visiteur (la plus proche), ou null.
 * cibles : [{ id, x, z, portee? }] ; une cible peut avoir sa propre portée.
 */
export function cibleVisee(x, z, cap, cibles, { portee = PORTEE, champ = CHAMP } = {}) {
  let meilleure = null
  let distanceMin = Infinity
  for (const c of cibles) {
    const vx = c.x - x
    const vz = c.z - z
    const d = Math.hypot(vx, vz)
    const devant = d && (vx * Math.sin(cap) + vz * Math.cos(cap)) / d
    if (d < (c.portee ?? portee) && d < distanceMin && devant > champ) {
      meilleure = c.id
      distanceMin = d
    }
  }
  return meilleure
}

/** Dans la scène : signale la cible visée (onCible(id | null)) quand elle change. */
export function useCibleVisee(etat, cibles, onCible) {
  const actuelle = useRef(undefined)
  const signaler = useRef(onCible)
  useEffect(() => {
    signaler.current = onCible
  })
  useFrame(() => {
    const { x, z, cap } = etat.current
    const id = cibleVisee(x, z, cap, cibles)
    if (id === actuelle.current) return
    actuelle.current = id
    signaler.current(id)
  })
}

/**
 * Hors de la scène : F (partout) ou Entrée (sur la scène elle-même) appelle onInteragir().
 * Entrée sur un bouton garde son rôle normal.
 */
export function useToucheInteraction(actif, onInteragir, sceneRef) {
  const interagir = useEffectEvent(() => onInteragir())
  useEffect(() => {
    if (!actif) return undefined
    const touche = (e) => {
      if (e.repeat || e.defaultPrevented) return
      if (e.target instanceof Element && e.target.closest('input, textarea')) return
      // Pas depuis un autre panneau ouvert par-dessus (tableau de bord, pause en famille…).
      const panneau = e.target instanceof Element ? e.target.closest('dialog') : null
      if (panneau && sceneRef.current && !panneau.contains(sceneRef.current)) return
      const surScene = e.target === sceneRef.current || e.target === document.body
      if (!(e.code === 'KeyF' || (e.key === 'Enter' && surScene))) return
      e.preventDefault()
      interagir()
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [actif, sceneRef])
}
