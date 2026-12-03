// Panneau de jeu accessible : <dialog> natif (focus piégé, Échap pour fermer, fond inerte).
import { Suspense, useEffect, useRef } from 'react'
import { useContenus } from '../i18n/contenus'
import ErreurBoundary from './ErreurBoundary'
import Mascotte from './mascotte/Mascotte.jsx'
import Traduit from '../i18n/Traduit'
import { useTraduction } from '../i18n/useTraduction'

// onRetour : appelé au clic sur « Retour » (geste du visiteur), pour reprendre la visite
// aussitôt (le navigateur n'autorise à reverrouiller la souris que pendant un clic).
export default function PanneauMachine({ machine, ouvert, onFermer, onRetour }) {
  const dialogue = useRef(null)
  const focusAvant = useRef(null)
  const titre = useRef(null)
  const fermetureTraitee = useRef(false)
  const { t } = useTraduction()
  const { machine: traduire } = useContenus()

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
    if (fermetureTraitee.current) {
      fermetureTraitee.current = false
      return
    }
    onFermer(false)
    // Rend le focus à l'élément qui a ouvert le panneau (bouton de la liste…).
    if (focusAvant.current?.isConnected) focusAvant.current.focus()
  }

  const Jeu = machine?.Jeu
  const tm = machine ? traduire(machine) : null

  // Ferme le panneau puis relance la visite (le canvas n'est plus inerte une fois fermé).
  function retour() {
    fermetureTraitee.current = true
    dialogue.current?.close()
    onFermer(true)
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
              <Traduit as="p" valeur={tm.mecanique} className="panneau-mecanique" />
              <Traduit as="h2" ref={titre} tabIndex={-1} valeur={tm.nom} id="panneau-titre" />
            </div>
            <button className="btn btn-secondary btn-small" onClick={retour}>
              <span aria-hidden="true">←</span> {t('panneau.retour')}
            </button>
          </header>
          <Traduit as="p" valeur={tm.accroche} />
          <p className="panneau-probas">
            <strong>{t('panneau.probabilites')}</strong> <Traduit valeur={tm.probabilites} />
          </p>
          {/* key : un jeu neuf à chaque machine. Si son code ne se charge pas (hors ligne,
              jamais ouvert), un message clair remplace le jeu : le reste du casino continue. */}
          <ErreurBoundary key={machine.id} repli={<RepliJeu />}>
            <Suspense fallback={<p>{t('panneau.chargement')}</p>}>
              <Jeu fermer={retour} />
              <Mascotte />
            </Suspense>
          </ErreurBoundary>
        </>
      )}
    </dialog>
  )
}

function RepliJeu() {
  const { t } = useTraduction()
  return (
    <div className="repli-erreur" role="alert">
      <p>
        <strong>{t('panneau.erreur')}</strong>
      </p>
      <p className="hint">{t('panneau.erreurAide')}</p>
      <button className="btn btn-secondary btn-small" onClick={() => window.location.reload()}>
        {t('erreur.recharger')}
      </button>
    </div>
  )
}
