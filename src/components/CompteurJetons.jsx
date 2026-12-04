import { useProgression } from '../hooks/useProgression'
import { useTraduction } from '../i18n/useTraduction'

// Solde de jetons, en haut à gauche de la salle. Le titre de la page reste pour les lecteurs
// d'écran (masqué à l'écran) ; le solde est annoncé quand il change.
// Dans l'arrivée en navette (wagon-musée, où l'on dépense des jetons) : sans titre, et placé
// par la classe `className`.
export default function CompteurJetons({ titre = true, className = '' }) {
  const { jetons } = useProgression()
  const { t } = useTraduction()

  return (
    <>
      {titre && <h1 className="visually-hidden">{t('barre.titre')}</h1>}
      <p className={`compteur-jetons ${className}`.trim()} aria-live="polite">
        <span aria-hidden="true">🪙</span> <strong>{jetons}</strong>{' '}
        {t('barre.motJetons', { n: jetons })}
      </p>
    </>
  )
}
