import { INVENTIONS } from '../data/inventions'
import { useProgression } from '../hooks/useProgression'

// Bandeau du casino : solde de jetons, progression, mode aléatoire, choix 2D / 3D.
export default function BarreCasino({ mode, webgl, onBasculer, onAleatoire, onVueEnsemble }) {
  const { jetons, decouvertes } = useProgression()
  const nbDecouvertes = Object.keys(decouvertes).length

  return (
    <div className="barre-casino">
      <h1 className="barre-titre">Le Casino des Inventions</h1>
      <p className="barre-info" aria-live="polite">
        <span aria-hidden="true">🪙</span> <strong>{jetons}</strong> jeton{jetons > 1 ? 's' : ''}
      </p>
      <p className="barre-info">
        {nbDecouvertes} / {INVENTIONS.length} inventions découvertes
      </p>
      <div className="barre-actions">
        {onVueEnsemble && (
          <button className="btn btn-secondary btn-small" onClick={onVueEnsemble}>
            Vue d'ensemble
          </button>
        )}
        <button className="btn btn-small" onClick={onAleatoire}>
          <span aria-hidden="true">🎲</span> Faites vos jeux
        </button>
        {webgl ? (
          <button className="btn btn-secondary btn-small" onClick={onBasculer}>
            {mode === '3d' ? 'Passer en vue 2D' : 'Passer en vue 3D'}
          </button>
        ) : (
          <span className="hint">Vue 3D indisponible sur cet appareil</span>
        )}
      </div>
    </div>
  )
}
