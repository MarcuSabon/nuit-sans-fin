// Regard à la première personne pour l'arrivée en navette (quai et wagon) : souris
// verrouillée (clic sur la scène), glissé du doigt, limites haut / bas, sensibilité.
// Les flèches sont lues par le déplacement (useDeplacement.js) : elles marchent toujours,
// même sans verrouillage.
// Le verrouillage lui-même (relance après Échap, sauts aberrants) : src/lib/verrouSouris.js.
import { useThree } from '@react-three/fiber'
import { useEffect, useEffectEvent } from 'react'
import { INCLINAISON_MAX, SENSIBILITE_DOIGT, SENSIBILITE_SOURIS } from '../../../casino/deplacement'
import { creerVerrou, mouvementAberrant } from '../../../lib/verrouSouris'

/** Tourne le regard de (dx, dy) pixels : cap libre, inclinaison bornée. */
export function tournerRegard(etat, dx, dy, sensibilite) {
  etat.cap -= dx * sensibilite
  etat.inclinaison = Math.max(
    -INCLINAISON_MAX,
    Math.min(INCLINAISON_MAX, etat.inclinaison - dy * sensibilite),
  )
}

/**
 * etat : ref { cap, inclinaison } modifiée sur place.
 * onVerrou(verrouille) : la souris est (ou n'est plus) verrouillée — la page affiche alors
 * « Clique pour regarder avec la souris » et masque le viseur.
 * onTourne() : le visiteur a bougé le regard (souris ou doigt).
 */
export function useRegard(etat, { onVerrou, onTourne } = {}) {
  const { gl, invalidate } = useThree()
  const signalerVerrou = useEffectEvent((v) => onVerrou?.(v))
  const signalerTourne = useEffectEvent(() => onTourne?.())

  useEffect(() => {
    const surface = gl.domElement
    const verrou = creerVerrou(surface, { onChange: signalerVerrou })
    signalerVerrou(verrou.verrouille()) // déjà verrouillée si l'on vient du quai
    let doigt = null

    function tourner(dx, dy, sensibilite) {
      tournerRegard(etat.current, dx, dy, sensibilite)
      signalerTourne()
      invalidate()
    }
    const clic = () => verrou.verrouiller()
    const souris = (e) => {
      if (!verrou.verrouille() || mouvementAberrant(e)) return
      tourner(e.movementX, e.movementY, SENSIBILITE_SOURIS)
    }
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
    window.addEventListener('pointercancel', leve)
    document.addEventListener('mousemove', souris)
    return () => {
      surface.removeEventListener('click', clic)
      surface.removeEventListener('pointerdown', pose)
      window.removeEventListener('pointermove', glisse)
      window.removeEventListener('pointerup', leve)
      window.removeEventListener('pointercancel', leve)
      document.removeEventListener('mousemove', souris)
      // Le Canvas est partagé par le quai et le wagon : la souris reste verrouillée quand on
      // monte à bord. La fin de l'arrivée (Arrivee.jsx) la libère ; un canvas retiré du
      // document la libère de lui-même.
      verrou.detacher({ garder: true })
    }
  }, [gl, invalidate, etat])
}
