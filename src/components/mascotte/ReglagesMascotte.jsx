import { useEffect, useRef, useState } from 'react'
import { useMascotte } from '../../hooks/useMascotte.js'

export default function ReglagesMascotte({ fermer }) {
  const { preferences, controleur } = useMascotte()
  const premier = useRef(null)
  const [confirmation, setConfirmation] = useState('')
  useEffect(() => premier.current?.focus(), [])
  return (
    <section className="memo-reglages" aria-label="Réglages de Mémo">
      <h3>À ton rythme</h3>
      <label htmlFor="memo-frequence">Fréquence des suggestions</label>
      <select
        ref={premier}
        id="memo-frequence"
        value={preferences.frequence}
        onChange={(e) => controleur.modifierPreferences({ frequence: e.target.value })}
      >
        <option value="demande">À la demande</option>
        <option value="discrete">Discrète</option>
        <option value="bavarde">Bavarde</option>
      </select>
      <p className="hint">
        Discrète : au plus un conseil par minute. Bavarde : au plus un toutes les 20 secondes.
        Jamais pendant une question.
      </p>
      <label className="memo-option">
        <input
          type="checkbox"
          checked={preferences.silencieuse}
          onChange={(e) => controleur.modifierPreferences({ silencieuse: e.target.checked })}
        />{' '}
        Faire taire les suggestions automatiques
      </label>
      <label className="memo-option">
        <input
          type="checkbox"
          checked={preferences.comparaison}
          onChange={(e) => controleur.modifierPreferences({ comparaison: e.target.checked })}
        />{' '}
        Mode Clippy : ton volontairement insistant
      </label>
      <p className="hint">
        Ce mode change le ton pour comparer. Il respecte le silence, la fréquence choisie et tes
        actions.
      </p>
      <div className="row">
        <button
          className="btn btn-secondary"
          onClick={() => {
            controleur.reinitialiser()
            setConfirmation('Réglages de Mémo réinitialisés.')
          }}
        >
          Réinitialiser mes réglages
        </button>
        <button className="btn" onClick={fermer}>
          Fermer les réglages
        </button>
      </div>
      <p role="status">{confirmation}</p>
    </section>
  )
}
