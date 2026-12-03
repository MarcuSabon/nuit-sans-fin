import { Link } from 'react-router'
import { useTraduction } from '../i18n/useTraduction'

// Bonus casino : une 404 thématisée.
export default function NotFound() {
  const { t } = useTraduction()
  return (
    <section className="container page-404">
      <p className="page-404-bille" aria-hidden="true">
        00
      </p>
      <h1>{t('notfound.titre')}</h1>
      <p>{t('notfound.texte')}</p>
      <Link className="btn" to="/">
        {t('notfound.retour')}
      </Link>
    </section>
  )
}
