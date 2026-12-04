// Bouton « Son » : musique lofi et bruits du casino (src/lib/ambianceSonore.js).
// Activé par défaut ; aria-pressed dit s'il est activé, le libellé aussi (pas que l'icône).
import { basculerSon, useSonActif } from '../lib/ambianceSonore'
import { useTraduction } from '../i18n/useTraduction'

export default function BoutonSon({ className = '' }) {
  const actif = useSonActif()
  const { t } = useTraduction()
  return (
    <button
      type="button"
      className={`btn btn-secondary btn-small ${className}`.trim()}
      aria-pressed={actif}
      title={actif ? t('son.couper') : t('son.activer')}
      onClick={basculerSon}
    >
      <span aria-hidden="true">{actif ? '🔊' : '🔇'}</span>{' '}
      {actif ? t('son.actif') : t('son.coupe')}
    </button>
  )
}
