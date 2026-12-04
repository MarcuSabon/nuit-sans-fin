// Le viseur au centre de l'écran quand la souris est verrouillée ; sinon, en bas et en petit
// (pour ne pas cacher le centre), le rappel « Clique pour regarder avec la souris »
// (Échap, changement de fenêtre, refus du navigateur). Le clic traverse le rappel.
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES_ARRIVEE } from '../textes'

export function Viseur({ verrouillee, viseur }) {
  return verrouillee && viseur ? <span className="casino-viseur" aria-hidden="true" /> : null
}

export function RappelSouris({ verrouillee }) {
  const { t } = useTraduction(TEXTES_ARRIVEE)
  if (verrouillee) return null
  return (
    <p className="arrivee-cliquer" aria-hidden="true">
      <span>🖱️</span> {t('arrivee.cliquerCourt')}
    </p>
  )
}
