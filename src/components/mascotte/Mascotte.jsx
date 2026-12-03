import { useLayoutEffect, useRef, useState } from 'react'
import { useMascotte } from '../../hooks/useMascotte.js'
import { usePrefereMoinsDeMouvement } from '../../hooks/usePrefereMoinsDeMouvement.js'
import ReglagesMascotte from './ReglagesMascotte.jsx'
import VisageMemo from './VisageMemo.jsx'

export default function Mascotte() {
  const { preferences, message, controleur } = useMascotte()
  const [reglages, setReglages] = useState(false)
  const [erreurAction, setErreurAction] = useState('')
  const aide = useRef(null)
  const boutonReglages = useRef(null)
  const contenu = useRef(null)
  const moinsDeMouvement = usePrefereMoinsDeMouvement()
  const [demande, setDemande] = useState(0)
  useLayoutEffect(() => {
    if (demande > 0) contenu.current?.focus()
  }, [demande])

  function fermerReglages() {
    setReglages(false)
    boutonReglages.current?.focus()
  }
  function fermerConseil() {
    controleur.fermerConseil()
    setErreurAction('')
    aide.current?.focus()
  }
  function demanderAide() {
    setErreurAction('')
    controleur.demanderAide()
    setDemande((numero) => numero + 1)
  }
  return (
    <aside
      lang="fr"
      className="memo"
      data-mascotte=""
      data-reduite={preferences.reduite}
      data-mouvement-reduit={moinsDeMouvement}
      onFocusCapture={(e) => {
        if (e.target.matches('input, select, textarea'))
          controleur.publierContexte({ saisie: true })
      }}
      onBlurCapture={(e) => {
        if (!e.relatedTarget?.matches('input, select, textarea'))
          controleur.publierContexte({ saisie: false })
      }}
      aria-label="Mémo, ton guide"
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'Escape' && (reglages || message)) {
          e.preventDefault()
          if (reglages) fermerReglages()
          else fermerConseil()
        }
      }}
    >
      <div className="memo-entete">
        <VisageMemo expression={message?.expression} />
        <div className="memo-identite">
          <strong>Mémo</strong>
          <span>Le jeton des souvenirs</span>
        </div>
        <span className="memo-etat">
          {preferences.silencieuse
            ? 'Silencieux'
            : preferences.frequence === 'demande'
              ? 'À ta demande'
              : 'À ton rythme'}
        </span>
      </div>
      <div className="row">
        <button ref={aide} className="btn" onClick={demanderAide} aria-expanded={Boolean(message)}>
          Aide de Mémo
        </button>
        <button
          ref={boutonReglages}
          className="btn btn-secondary"
          aria-expanded={reglages}
          onClick={() => setReglages(!reglages)}
        >
          Réglages de Mémo
        </button>
        <button
          className="btn btn-secondary"
          aria-pressed={preferences.reduite}
          onClick={() => controleur.modifierPreferences({ reduite: !preferences.reduite })}
        >
          {preferences.reduite ? 'Déployer Mémo' : 'Réduire Mémo'}
        </button>
        <button
          className="btn btn-secondary"
          aria-pressed={preferences.silencieuse}
          onClick={() => controleur.modifierPreferences({ silencieuse: !preferences.silencieuse })}
        >
          {preferences.silencieuse ? 'Réactiver les suggestions' : 'Faire taire Mémo'}
        </button>
      </div>
      <p className="visually-hidden" role="status">
        {message?.annonce && !preferences.reduite ? message.texte : ''}
      </p>
      {message && !preferences.reduite && (
        <div ref={contenu} tabIndex={-1} className="memo-conseil">
          <p>
            {preferences.comparaison ? 'Hé, écoute ! ' : ''}
            {message.texte}
          </p>
          <div className="row">
            {message.action && (
              <button
                className="btn"
                onClick={() => {
                  if (!controleur.executerAction(message.action)) {
                    setErreurAction(
                      'Cette action n’est plus disponible. Demande-moi une aide actualisée.',
                    )
                    aide.current?.focus()
                  }
                }}
              >
                {message.libelle}
              </button>
            )}
            <button className="btn btn-secondary" onClick={fermerConseil}>
              Fermer le conseil
            </button>
          </div>
        </div>
      )}
      {erreurAction && <p role="status">{erreurAction}</p>}
      {reglages && <ReglagesMascotte fermer={fermerReglages} />}
    </aside>
  )
}
