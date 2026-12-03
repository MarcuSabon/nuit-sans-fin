import { INVENTIONS } from '../data/inventions'
import { useProgression } from '../hooks/useProgression'
import { useTraduction } from '../i18n/useTraduction'

// Bandeau du casino : solde de jetons, progression, mode aléatoire, choix 2D / 3D.
export default function BarreCasino({ mode, webgl, onBasculer, onAleatoire, onVueEnsemble }) {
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
        {onVueEnsemble && (
          <button className="btn btn-secondary btn-small" onClick={onVueEnsemble}>
            {t('barre.vueEnsemble')}
          </button>
        )}
        <button className="btn btn-small" onClick={onAleatoire}>
          <span aria-hidden="true">🎲</span> {t('barre.aleatoire')}
        </button>
        {webgl ? (
          <button className="btn btn-secondary btn-small" onClick={onBasculer}>
            {mode === '3d' ? t('barre.vers2D') : t('barre.vers3D')}
          </button>
        ) : (
          <span className="hint">{t('barre.sans3D')}</span>
        )}
      </div>
    </div>
  )
}
