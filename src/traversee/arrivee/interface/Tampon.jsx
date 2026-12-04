// Tampon du douanier : il « s'imprime » à l'écran (un seul coup, sans clignoter).
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES_ARRIVEE } from '../textes'

export default function Tampon({ numero }) {
  const { t } = useTraduction(TEXTES_ARRIVEE)
  if (!numero) return null
  return (
    <div className="arrivee-tampon">
      <p aria-hidden="true">
        <span>🛂</span> {t('arrivee.tampon')}
      </p>
      <p className="visually-hidden" role="status">
        {t('arrivee.tamponAnnonce')}
      </p>
    </div>
  )
}
