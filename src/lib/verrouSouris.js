// Verrouillage de la souris (Pointer Lock) pour regarder à la première personne.
// Partagé par le casino (Visiteur.jsx) et l'arrivée en navette (premiere-personne/useRegard.js).
//
// Pièges corrigés ici :
//  - Chrome refuse un nouveau verrouillage pendant ~1 s après Échap : on réessaie une fois
//    après 1,1 s (le clic du visiteur compte encore comme geste), puis on abandonne : la page
//    garde alors son message « Clique pour regarder avec la souris » ;
//  - on demande d'abord les mouvements bruts (unadjustedMovement : pas d'accélération du
//    système, moins de sauts), puis sans option si le navigateur ne sait pas faire ;
//  - Chrome envoie parfois un mousemove énorme (saut de plusieurs centaines de pixels) :
//    voir mouvementAberrant().

const RELANCE_MS = 1100
const SAUT_MAX = 250 // pixels : au-delà, le mouvement est un bug du navigateur

/** Vrai si ce mousemove est un saut aberrant (à ignorer). */
export function mouvementAberrant(e) {
  return Math.abs(e.movementX) > SAUT_MAX || Math.abs(e.movementY) > SAUT_MAX
}

/**
 * Prépare le verrouillage de `surface`. onChange(verrouille) est appelé à chaque changement,
 * et avec false quand une demande échoue définitivement.
 * Renvoie { verrouiller(), verrouille(), liberer(), detacher() }.
 */
export function creerVerrou(surface, { onChange } = {}) {
  let essais = 0
  let relance = null
  const verrouille = () => document.pointerLockElement === surface

  function demander(options) {
    try {
      return options ? surface.requestPointerLock?.(options) : surface.requestPointerLock?.()
    } catch (err) {
      return Promise.reject(err)
    }
  }

  function echec() {
    if (verrouille()) return
    if (relance) return // une nouvelle tentative est déjà prévue
    if (essais > 1) {
      onChange?.(false) // abandon : le message reste visible, un nouveau clic réessaiera
      return
    }
    relance = setTimeout(() => {
      relance = null
      essayer()
    }, RELANCE_MS)
  }

  function essayer() {
    if (verrouille()) return
    essais += 1
    const promesse = demander({ unadjustedMovement: true })
    // Anciens navigateurs : pas de promesse, l'échec arrive par l'événement pointerlockerror.
    promesse?.catch?.((err) => {
      if (err?.name !== 'NotSupportedError') return echec()
      // Mouvements bruts non pris en charge (Linux, certains navigateurs) : sans option.
      demander()?.catch?.(echec)
    })
  }

  /** Nouvelle demande du visiteur (clic) : deux essais au plus. */
  function verrouiller() {
    if (verrouille()) return
    clearTimeout(relance)
    relance = null
    essais = 0
    essayer()
  }

  function changement() {
    const v = verrouille()
    if (v) {
      clearTimeout(relance)
      relance = null
    }
    onChange?.(v)
  }

  document.addEventListener('pointerlockchange', changement)
  document.addEventListener('pointerlockerror', echec)

  return {
    verrouiller,
    verrouille,
    liberer() {
      if (verrouille()) document.exitPointerLock()
    },
    /** garder : la souris reste verrouillée (la même surface sert à la scène suivante). */
    detacher({ garder = false } = {}) {
      clearTimeout(relance)
      document.removeEventListener('pointerlockchange', changement)
      document.removeEventListener('pointerlockerror', echec)
      if (!garder && verrouille()) document.exitPointerLock()
    },
  }
}
