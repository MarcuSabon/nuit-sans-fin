import { INVENTIONS } from '../data/inventions'
import { useProgression } from '../hooks/useProgression'
import { useTraduction } from '../i18n/useTraduction'

// Bandeau du casino : solde de jetons, progression, mode aléatoire.
export default function BarreCasino({ onAleatoire }) {
  const { jetons, decouvertes } = useProgression()
  const { t } = useTraduction()
  const nbDecouvertes = Object.keys(decouvertes).length

  return (
    <div className="barre-casino">
      <h1 className="barre-titre">{t('barre.titre')}</h1>
      <p className="barre-info" aria-live="polite">
        <span aria-hidden="true">🪙</span> <strong>{jetons}</strong>{' '}
        {t('barre.motJetons', { n: jetons })}
      </p>
      <p className="barre-info">
        {t('barre.decouvertes', { n: nbDecouvertes, total: INVENTIONS.length })}
      </p>
      <div className="barre-actions">
        <button className="btn btn-small" onClick={onAleatoire}>
          <span aria-hidden="true">🎲</span> {t('barre.aleatoire')}
        </button>
      </div>
    </div>
  )
}
