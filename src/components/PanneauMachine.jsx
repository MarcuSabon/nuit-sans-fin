// Panneau de jeu accessible : <dialog> natif (focus piégé, Échap pour fermer, fond inerte).
import { Suspense, useEffect, useRef } from 'react'
import Mascotte from './mascotte/Mascotte.jsx'

// onRetour : appelé au clic sur « Retour » (geste du visiteur), pour reprendre la visite
// aussitôt (le navigateur n'autorise à reverrouiller la souris que pendant un clic).
export default function PanneauMachine({ machine, ouvert, onFermer, onRetour }) {
  const dialogue = useRef(null)
  const focusAvant = useRef(null)
  const titre = useRef(null)
  const retourDemande = useRef(false)

  useEffect(() => {
    const d = dialogue.current
    if (!d) return
    if (ouvert && !d.open) {
      focusAvant.current = document.activeElement
      d.showModal()
      titre.current?.focus()
    } else if (!ouvert && d.open) {
      d.close()
    }
  }, [ouvert, machine])

  function quandFerme() {
    const reprendre = retourDemande.current
    retourDemande.current = false
    onFermer(reprendre)
    // Rend le focus à l'élément qui a ouvert le panneau (bouton de la liste…).
    if (!reprendre && focusAvant.current?.isConnected) focusAvant.current.focus()
  }

  const Jeu = machine?.Jeu

  // Ferme le panneau puis relance la visite (le canvas n'est plus inerte une fois fermé).
  function retour() {
    retourDemande.current = true
    dialogue.current?.close()
    onRetour?.()
  }

  return (
    <dialog
      ref={dialogue}
      className="panneau-machine"
      aria-labelledby="panneau-titre"
      onClose={quandFerme}
    >
      {machine && (
        <>
          <header className="panneau-entete">
            <div>
              <p className="panneau-mecanique">{machine.mecanique}</p>
              <h2 ref={titre} id="panneau-titre" tabIndex={-1}>
                {machine.nom}
              </h2>
            </div>
            <button className="btn btn-secondary btn-small" onClick={retour}>
              <span aria-hidden="true">←</span> Retour au musée
            </button>
          </header>
          <p>{machine.accroche}</p>
          <p className="panneau-probas">
            <strong>Probabilités :</strong> {machine.probabilites}
          </p>
          <Suspense fallback={<p>Chargement du jeu…</p>}>
            {/* key : un jeu neuf à chaque machine */}
            <Jeu key={machine.id} fermer={retour} />
            <Mascotte />
          </Suspense>
        </>
      )}
    </dialog>
  )
}
