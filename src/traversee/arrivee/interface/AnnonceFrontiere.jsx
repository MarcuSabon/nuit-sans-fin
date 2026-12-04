// Frontière franchie dans le train : une annonce dans les deux langues, affichée et lue
// (chaque langue avec le bon accent), pendant que l'écran du wagon bascule ses palettes.
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES_TRAVERSEE } from '../../textes'

export default function AnnonceFrontiere({ annonce }) {
  const { t } = useTraduction(TEXTES_TRAVERSEE)
  return (
    <p className="arrivee-sous-titre arrivee-frontiere" aria-live="polite">
      {annonce && (
        <>
          <span aria-hidden="true">{annonce.vers === 'en' ? '🇬🇧' : '🇫🇷'} </span>
          <span lang="fr">{t(`palettes.annonce.fr.${annonce.vers}`)}</span>
          <br />
          <span lang="en">{t(`palettes.annonce.en.${annonce.vers}`)}</span>
        </>
      )}
    </p>
  )
}
