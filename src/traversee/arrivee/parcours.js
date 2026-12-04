// Machine à états de l'arrivée en navette : une phase à la fois, des transitions nommées.
//
//   quai ──embarquer──▶ embarquement ──installe──▶ wagon ──versLeCasino──▶ sortie ──▶ fini
//     (n'importe quelle phase) ──terminer──▶ fini
//
// La phase « wagon » couvre tout le train : le wagon des voyageurs, puis (porte du vestibule
// ouverte : ouvrirMusee) le soufflet et le wagon-musée, qu'on parcourt à pied. On y reste
// aussi longtemps qu'on veut : seule la porte dorée du casino, au bout du musée (ou « Aller au
// casino »), en sort. Retours du casino : on part directement de la phase wagon, debout dans
// le vestibule ou devant la porte du musée.
// L'embarquement est le fondu entre le quai et le wagon ; la sortie, le fondu vers le casino.
// `depart` est l'heure où le train démarre (null tant qu'il est en gare) ; `debutWagon`
// l'heure de la montée à bord (0 si l'on revient du casino) ; `ouverture` l'heure où la porte
// du wagon-musée s'est ouverte (null : fermée).
import { useCallback, useEffect, useReducer, useRef } from 'react'

export const FONDU = 600 // ms
const ANNONCE_CONDUCTEUR = 600 // ms après l'arrivée dans le wagon
const DEPART_TRAIN = 2800 // le train démarre
const DUREE_ANNONCE = 8000 // puis l'annonce s'efface
const SORTIE = 900 // on passe la porte du casino : le fondu

const TRANSITIONS = {
  quai: { embarquer: 'embarquement' },
  embarquement: { installe: 'wagon' },
  wagon: { versLeCasino: 'sortie' },
  sortie: {},
  fini: {},
}

const VIDE = { debutWagon: 0, depart: null, annonce: '', ouverture: null }
// lieu : 'quai', 'wagon' (retour dans le vestibule) ou 'musee' (retour devant la porte du
// casino, porte du vestibule déjà ouverte). Au retour, le train roule déjà depuis longtemps.
const initial = (lieu) => {
  if (lieu === 'wagon') return { ...VIDE, phase: 'wagon', depart: 1 }
  if (lieu === 'musee') return { ...VIDE, phase: 'wagon', depart: 1, ouverture: 1 }
  return { ...VIDE, phase: 'quai' }
}

function reduire(etat, action) {
  if (action.type === 'terminer') return { ...etat, phase: 'fini' }
  if (action.type === 'annonce') return { ...etat, annonce: action.texte }
  if (action.type === 'demarrer') return etat.depart ? etat : { ...etat, depart: action.le }
  if (action.type === 'ouvrirMusee')
    return etat.phase === 'wagon' && !etat.ouverture ? { ...etat, ouverture: action.le } : etat
  const suivante = TRANSITIONS[etat.phase][action.type]
  if (!suivante) return etat // transition impossible depuis cette phase : ignorée
  if (suivante === 'wagon') return { ...etat, phase: suivante, debutWagon: action.le }
  return { ...etat, phase: suivante }
}

/**
 * Parcours de l'arrivée. Les horaires sont gérés ici ; la page réagit aux phases.
 * lieu : 'quai' (arrivée complète), 'wagon' ou 'musee' (retours du casino).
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

  // La porte du vestibule s'ouvre sur le wagon-musée (elle reste ouverte).
  const ouvrirMusee = useCallback(() => envoyer({ type: 'ouvrirMusee', le: Date.now() }), [])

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
    ouvrirMusee,
    versLeCasino,
    terminer,
  }
}
