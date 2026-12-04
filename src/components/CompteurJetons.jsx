import { useProgression } from '../hooks/useProgression'
import { useTraduction } from '../i18n/useTraduction'

// Solde de jetons, en haut à gauche de la salle. Le titre de la page reste pour les lecteurs
// d'écran (masqué à l'écran) ; le solde est annoncé quand il change.
export default function CompteurJetons() {
  const { jetons } = useProgression()
  const { t } = useTraduction()

  return (
    <>
      <h1 className="visually-hidden">{t('barre.titre')}</h1>
      <p className="compteur-jetons" aria-live="polite">
        <span aria-hidden="true">🪙</span> <strong>{jetons}</strong>{' '}
        {t('barre.motJetons', { n: jetons })}
      </p>
    </>
  )
}
