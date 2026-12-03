import { NavLink, Outlet, useLocation } from 'react-router'
import { useTraduction } from '../i18n/useTraduction'
import ErreurBoundary from './ErreurBoundary'

const liens = [{ to: '/', cle: 'layout.lienCasino' }]

export default function Layout() {
  const { t, langue, basculerLangue } = useTraduction()
  const autreLangue = langue === 'fr' ? 'en' : 'fr'
  const { pathname } = useLocation()

  return (
    <div className="layout">
      <a className="skip-link" href="#main">
        {t('layout.allerContenu')}
      </a>
      <header className="site-header">
        <NavLink to="/" className="brand">
          <span aria-hidden="true">🎰</span> {t('layout.marque')}
        </NavLink>
        <nav aria-label={t('layout.navigation')}>
          <ul>
            {liens.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end>
                  {t(l.cle)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="entete-outils" role="group" aria-label={t('layout.outils')}>
          {/* Le libellé est écrit dans l'autre langue : il est lisible par celui qui la cherche. */}
          <button
            className="btn btn-secondary btn-small"
            lang={autreLangue}
            onClick={basculerLangue}
            title={t('layout.langueAide')}
          >
            <span aria-hidden="true">{autreLangue === 'en' ? '🇬🇧' : '🇫🇷'}</span>{' '}
            {t('layout.langue')}
          </button>
        </div>
      </header>
      <main id="main" className="site-main">
        {/* Une page qui plante (ou dont le code manque hors ligne) n'emporte pas tout le site. */}
        <ErreurBoundary key={pathname} repli={<RepliPage />}>
          <Outlet />
        </ErreurBoundary>
      </main>
      <footer className="site-footer">
        <p>{t('layout.pied')}</p>
      </footer>
    </div>
  )
}

function RepliPage() {
  const { t } = useTraduction()
  return (
    <section className="container repli-erreur" role="alert">
      <p>{t('erreur.page')}</p>
      <button className="btn" onClick={() => window.location.reload()}>
        {t('erreur.recharger')}
      </button>
    </section>
  )
}
