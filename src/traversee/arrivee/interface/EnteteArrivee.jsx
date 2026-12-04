// En-tête de l'arrivée : où l'on est, quoi faire, un raccourci pour monter à bord (quai) et
// « Que faire ici ? » (la liste de tout ce qu'on peut faire, sans viser).
// Il se replie en une ligne (titre + « ? ») après quelques secondes pour dégager la vue ;
// il se redéplie quand la consigne change (nouvelle phase, tunnel…) ou avec « ? ».
// Pas de repli tant que le focus ou la souris est dedans.
import { useEffect, useState } from 'react'
import BoutonSon from '../../../components/BoutonSon'
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES_ARRIVEE } from '../textes'

const LIEUX = {
  quai: { symbole: '🚉', titre: 'arrivee.quai' },
  wagon: { symbole: '🚆', titre: 'arrivee.wagon' },
  tunnel: { symbole: '🌑', titre: 'arrivee.tunnel' },
  musee: { symbole: '🏛️', titre: 'arrivee.musee' },
}

export const DUREE_ENTETE = 6000 // ms

export default function EnteteArrivee({ lieu, aide, onEmbarquer, onQueFaire }) {
  const { t } = useTraduction(TEXTES_ARRIVEE)
  const { symbole, titre } = LIEUX[lieu]
  const [deplie, setDeplie] = useState(true)
  const [demande, setDemande] = useState(false) // déplié par le visiteur : il le replie lui-même
  const [dedans, setDedans] = useState(false)
  // Nouvelle consigne : on la montre à nouveau.
  const [pour, setPour] = useState(aide)
  if (pour !== aide) {
    setPour(aide)
    setDeplie(true)
    setDemande(false)
  }

  useEffect(() => {
    if (!deplie || demande || dedans) return undefined
    const minuterie = setTimeout(() => setDeplie(false), DUREE_ENTETE)
    return () => clearTimeout(minuterie)
  }, [deplie, demande, dedans, pour])

  return (
    <header
      className={`arrivee-entete${deplie ? '' : ' replie'}`}
      onMouseEnter={() => setDedans(true)}
      onMouseLeave={() => setDedans(false)}
      onFocus={() => setDedans(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setDedans(false)
      }}
    >
      <div className="arrivee-entete-ligne">
        <h2 id="arrivee-titre">
          <span aria-hidden="true">{symbole}</span> {t(titre)}
        </h2>
        <button
          type="button"
          className="btn btn-secondary btn-small arrivee-aide-bouton"
          aria-expanded={deplie}
          aria-controls="arrivee-aide"
          aria-label={deplie ? t('arrivee.aideReplier') : t('arrivee.aideAfficher')}
          title={deplie ? t('arrivee.aideReplier') : t('arrivee.aideAfficher')}
          onClick={() => {
            setDemande(!deplie)
            setDeplie(!deplie)
          }}
        >
          <span aria-hidden="true">{deplie ? '▴' : '?'}</span>
        </button>
        {/* La page dessous est inerte pendant l'arrivée : le bouton son est aussi ici. */}
        <BoutonSon />
      </div>
      <div id="arrivee-aide" className="arrivee-entete-aide" hidden={!deplie}>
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
      </div>
    </header>
  )
}
