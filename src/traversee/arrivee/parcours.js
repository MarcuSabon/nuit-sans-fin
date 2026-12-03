// Machine à états de l'arrivée en navette : une phase à la fois, des transitions nommées.
//
//   quai ──embarquer──▶ embarquement ──installe──▶ wagon ──tunnel──▶ tunnel
//     (n'importe quelle phase) ──terminer──▶ fini
//
// L'embarquement est le fondu entre le quai et le wagon. `depart` est l'heure où le train
// démarre (null tant qu'il est en gare) ; `debutWagon` l'heure de l'arrivée dans le wagon.
import { useCallback, useEffect, useReducer, useRef } from 'react'

export const FONDU = 600 // ms
const ANNONCE_CONDUCTEUR = 600 // ms après l'arrivée dans le wagon
const DEPART_TRAIN = 2800 // le train démarre
const TRAJET = 15_000 // paysage, puis tunnel
const TUNNEL = 5000 // puis la frontière

const TRANSITIONS = {
  quai: { embarquer: 'embarquement' },
  embarquement: { installe: 'wagon' },
  wagon: { tunnel: 'tunnel' },
  tunnel: {},
  fini: {},
}

const INITIAL = { phase: 'quai', debutWagon: 0, depart: null, annonce: '' }

function reduire(etat, action) {
  if (action.type === 'terminer') return { ...etat, phase: 'fini' }
  if (action.type === 'annonce') return { ...etat, annonce: action.texte }
  if (action.type === 'demarrer') return etat.depart ? etat : { ...etat, depart: action.le }
  const suivante = TRANSITIONS[etat.phase][action.type]
  if (!suivante) return etat // transition impossible depuis cette phase : ignorée
  if (suivante === 'wagon') return { ...etat, phase: suivante, debutWagon: action.le }
  if (suivante === 'tunnel') return { ...etat, phase: suivante, annonce: '' }
  return { ...etat, phase: suivante }
}

/**
 * Parcours de l'arrivée. Les horaires sont gérés ici ; la page réagit aux phases.
 * texteAnnonce : annonce du conducteur. onTunnel / onFin : effets de la traversée.
 */
export function useParcours({ texteAnnonce, onTunnel, onFin }) {
  const [etat, envoyer] = useReducer(reduire, INITIAL)
  const minuteries = useRef([])
  const rappels = useRef({ texteAnnonce, onTunnel, onFin })
  useEffect(() => {
    rappels.current = { texteAnnonce, onTunnel, onFin }
  })
  useEffect(() => () => minuteries.current.forEach(clearTimeout), [])
  const plus = (ms, f) => minuteries.current.push(setTimeout(f, ms))

  const embarquer = useCallback(() => {
    if (etat.phase !== 'quai') return
    envoyer({ type: 'embarquer' })
    plus(FONDU, () => {
      envoyer({ type: 'installe', le: Date.now() })
      plus(ANNONCE_CONDUCTEUR, () =>
        envoyer({ type: 'annonce', texte: rappels.current.texteAnnonce }),
      )
      plus(DEPART_TRAIN, () => envoyer({ type: 'demarrer', le: Date.now() }))
      plus(DEPART_TRAIN + TRAJET, () => {
        envoyer({ type: 'tunnel' })
        rappels.current.onTunnel?.()
      })
      plus(DEPART_TRAIN + TRAJET + TUNNEL, () => envoyer({ type: 'terminer' }))
    })
  }, [etat.phase])

  const terminer = useCallback(() => envoyer({ type: 'terminer' }), [])

  // Fin (passée ou arrivée au bout) : une seule fois.
  const finie = useRef(false)
  useEffect(() => {
    if (etat.phase !== 'fini' || finie.current) return
    finie.current = true
    minuteries.current.forEach(clearTimeout)
    rappels.current.onFin?.()
  }, [etat.phase])

  return {
    ...etat,
    fondu: etat.phase === 'embarquement',
    // Le décor 3D : le quai jusqu'au fondu compris, puis le wagon.
    scene: etat.phase === 'quai' || etat.phase === 'embarquement' ? 'quai' : 'wagon',
    embarquer,
    terminer,
  }
}
