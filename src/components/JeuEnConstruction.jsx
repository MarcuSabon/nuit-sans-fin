import { useTraduction } from '../i18n/useTraduction'

// Jeu provisoire des machines pas encore construites. L'idée est écrite en français.
export default function JeuEnConstruction({ idee }) {
  const { t } = useTraduction()
  return (
    <div className="en-construction">
      <p>
        <strong>{t('construction.titre')}</strong> <span lang="fr">{idee}</span>
      </p>
      <p className="hint">{t('construction.aide')}</p>
    </div>
  )
}
