// Centre de l'écran : le viseur quand la souris est verrouillée, sinon le message
// « Clique pour regarder avec la souris » (Échap, changement de fenêtre, refus du
// navigateur). Le clic traverse le message jusqu'à la scène.
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES_ARRIVEE } from '../textes'

export default function Visee({ verrouillee, viseur }) {
  const { t } = useTraduction(TEXTES_ARRIVEE)
  if (verrouillee) return viseur ? <span className="casino-viseur" aria-hidden="true" /> : null
  return (
    <p className="arrivee-cliquer" aria-hidden="true">
      🖱️ {t('arrivee.cliquerCourt')}
    </p>
  )
}
