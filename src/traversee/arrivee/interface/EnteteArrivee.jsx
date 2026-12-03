// En-tête de l'arrivée : où l'on est, quoi faire, et un raccourci pour monter à bord.
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES_ARRIVEE } from '../textes'

const LIEUX = {
  quai: { symbole: '🚉', titre: 'arrivee.quai', aide: 'arrivee.quaiAide' },
  wagon: { symbole: '🚆', titre: 'arrivee.wagon', aide: 'arrivee.wagonAide' },
  tunnel: { symbole: '🌑', titre: 'arrivee.tunnel', aide: 'arrivee.tunnelAide' },
}

export default function EnteteArrivee({ lieu, onEmbarquer }) {
  const { t } = useTraduction(TEXTES_ARRIVEE)
  const { symbole, titre, aide } = LIEUX[lieu]
  return (
    <header className="arrivee-entete">
      <h2 id="arrivee-titre">
        <span aria-hidden="true">{symbole}</span> {t(titre)}
      </h2>
      <p>{t(aide)}</p>
      {onEmbarquer && (
        <button type="button" className="btn btn-secondary btn-small" onClick={onEmbarquer}>
          <span aria-hidden="true">🚪</span> {t('arrivee.directement')}
        </button>
      )}
    </header>
  )
}
