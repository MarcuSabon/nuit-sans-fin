// Machine à états de l'arrivée en navette : une phase à la fois, des transitions nommées.
//
//   quai ──embarquer──▶ embarquement ──installe──▶ wagon ──versLeCasino──▶ sortie ──▶ fini
//     (n'importe quelle phase) ──terminer──▶ fini
//
// On reste dans le wagon aussi longtemps qu'on veut : seule la porte du casino (ou « Aller
// au casino ») en sort. Retour du casino : on part directement de la phase wagon.
// L'embarquement est le fondu entre le quai et le wagon ; la sortie, la porte du casino qui
// s'ouvre puis le fondu. `depart` est l'heure où le train démarre (null tant qu'il est en
// gare) ; `debutWagon` l'heure de la montée à bord (0 si l'on revient du casino) ;
// `ouverture` l'heure où la porte du casino s'ouvre.
import { useCallback, useEffect, useReducer, useRef } from 'react'

export const FONDU = 600 // ms
const ANNONCE_CONDUCTEUR = 600 // ms après l'arrivée dans le wagon
const DEPART_TRAIN = 2800 // le train démarre
const DUREE_ANNONCE = 8000 // puis l'annonce s'efface
const SORTIE = 900 // la porte du casino s'ouvre, puis le fondu

const TRANSITIONS = {
  quai: { embarquer: 'embarquement' },
  embarquement: { installe: 'wagon' },
  wagon: { versLeCasino: 'sortie' },
  sortie: {},
  fini: {},
}

const VIDE = { debutWagon: 0, depart: null, annonce: '', ouverture: null }
const initial = (lieu) =>
  lieu === 'wagon'
    ? { ...VIDE, phase: 'wagon', depart: 1 } // le train roule déjà depuis longtemps
    : { ...VIDE, phase: 'quai' }

function reduire(etat, action) {
  if (action.type === 'terminer') return { ...etat, phase: 'fini' }
  if (action.type === 'annonce') return { ...etat, annonce: action.texte }
  if (action.type === 'demarrer') return etat.depart ? etat : { ...etat, depart: action.le }
  const suivante = TRANSITIONS[etat.phase][action.type]
  if (!suivante) return etat // transition impossible depuis cette phase : ignorée
  if (suivante === 'wagon') return { ...etat, phase: suivante, debutWagon: action.le }
  if (suivante === 'sortie') return { ...etat, phase: suivante, ouverture: action.le }
  return { ...etat, phase: suivante }
}

/**
 * Parcours de l'arrivée. Les horaires sont gérés ici ; la page réagit aux phases.
 * lieu : 'quai' (arrivée complète) ou 'wagon' (retour du casino).
 * texteAnnonce : annonce du conducteur. onDepart : le train démarre. onFin : on part au casino.
 */
export function useParcours({ lieu = 'quai', texteAnnonce, onDepart, onFin }) {
  const [etat, envoyer] = useReducer(reduire, lieu, initial)
  const minuteries = useRef([])
  const rappels = useRef({ texteAnnonce, onDepart, onFin })
  useEffect(() => {
    rappels.current = { texteAnnonce, onDepart, onFin }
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
      plus(ANNONCE_CONDUCTEUR + DUREE_ANNONCE, () => envoyer({ type: 'annonce', texte: '' }))
      plus(DEPART_TRAIN, () => {
        envoyer({ type: 'demarrer', le: Date.now() })
        rappels.current.onDepart?.()
      })
    })
  }, [etat.phase])

  const versLeCasino = useCallback(() => {
    if (etat.phase !== 'wagon') return
    envoyer({ type: 'versLeCasino', le: Date.now() })
    plus(SORTIE, () => envoyer({ type: 'terminer' }))
  }, [etat.phase])

  const terminer = useCallback(() => envoyer({ type: 'terminer' }), [])

  // Fin (passée ou par la porte du casino) : une seule fois.
  const finie = useRef(false)
  useEffect(() => {
    if (etat.phase !== 'fini' || finie.current) return
    finie.current = true
    minuteries.current.forEach(clearTimeout)
    rappels.current.onFin?.()
  }, [etat.phase])

  return {
    ...etat,
    fondu: etat.phase === 'embarquement' || etat.phase === 'sortie',
    // Le décor 3D : le quai jusqu'au fondu compris, puis le wagon.
    scene: etat.phase === 'quai' || etat.phase === 'embarquement' ? 'quai' : 'wagon',
    embarquer,
    versLeCasino,
    terminer,
  }
}
