import { INVENTIONS } from '../data/inventions'
import { useProgression } from '../hooks/useProgression'

// Bandeau du casino : solde de jetons, progression, mode aléatoire.
export default function BarreCasino({ onAleatoire, onMenu }) {
  const { jetons, decouvertes } = useProgression()
  const nbDecouvertes = INVENTIONS.filter((inv) => decouvertes[inv.id]).length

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
        <button className="btn btn-small btn-secondary" onClick={onMenu}>
          Menu et aide
        </button>
        <button className="btn btn-small" onClick={onAleatoire}>
          <span aria-hidden="true">🎲</span> Faites vos jeux
        </button>
      </div>
    </div>
  )
}
