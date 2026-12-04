// En-tête de l'arrivée : où l'on est, quoi faire, un raccourci pour monter à bord (quai) et
// « Que faire ici ? » (la liste de tout ce qu'on peut faire, sans viser).
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES_ARRIVEE } from '../textes'

const LIEUX = {
  quai: { symbole: '🚉', titre: 'arrivee.quai' },
  wagon: { symbole: '🚆', titre: 'arrivee.wagon' },
  tunnel: { symbole: '🌑', titre: 'arrivee.tunnel' },
}

export default function EnteteArrivee({ lieu, aide, onEmbarquer, onQueFaire }) {
  const { t } = useTraduction(TEXTES_ARRIVEE)
  const { symbole, titre } = LIEUX[lieu]
  return (
    <header className="arrivee-entete">
      <h2 id="arrivee-titre">
        <span aria-hidden="true">{symbole}</span> {t(titre)}
      </h2>
      <p>{t(aide)}</p>
      <div className="row">
        {onEmbarquer && (
          <button type="button" className="btn btn-secondary btn-small" onClick={onEmbarquer}>
            <span aria-hidden="true">🚪</span> {t('arrivee.directement')}
          </button>
        )}
        <button type="button" className="btn btn-secondary btn-small" onClick={onQueFaire}>
          <span aria-hidden="true">❓</span> {t('arrivee.queFaire')}
        </button>
      </div>
    </header>
  )
}
