import { lazy, Suspense, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useTraduction } from '../i18n/useTraduction'
import AnnonceTraversee from '../traversee/AnnonceTraversee'
import BandeauTraversee from '../traversee/BandeauTraversee'
import MoteurTraversee from '../traversee/MoteurTraversee'
import { TEXTES_TRAVERSEE } from '../traversee/textes'
import ErreurBoundary from './ErreurBoundary'
import { ID_LISTE_MACHINES } from './ListeMachines'

// Le tableau de bord de la traversée n'est téléchargé qu'à la première ouverture.
const RegieTraversee = lazy(() => import('../traversee/RegieTraversee'))

const liens = [
  { to: '/', cle: 'layout.lienCasino' },
  { to: '/inventions', cle: 'layout.lienCatalogue' },
  { to: '/souvenirs', cle: 'layout.lienSouvenirs' },
]

export default function Layout() {
  const { t, langue, basculerLangue } = useTraduction(TEXTES_TRAVERSEE)
  const autreLangue = langue === 'fr' ? 'en' : 'fr'
  const { pathname, search } = useLocation()
  const [regieOuverte, setRegieOuverte] = useState(false)
  const [regieChargee, setRegieChargee] = useState(false)

  function ouvrirRegie() {
    setRegieChargee(true)
    setRegieOuverte(true)
  }

  // Un lien suivi depuis le tableau de bord (ex. « Jouer en famille ») le referme.
  const [adresse, setAdresse] = useState(pathname + search)
  if (adresse !== pathname + search) {
    setAdresse(pathname + search)
    setRegieOuverte(false)
  }

  return (
    <div className="layout">
      {/* Sur le casino, le premier Tab mène à la liste des machines (jouer sans viser en 3D).
          Lien du routeur (pas d'ancre native) : le navigateur ne retire pas le focus que la page
          donne à la liste. */}
      {pathname === '/' && (
        <Link className="skip-link" to={{ hash: ID_LISTE_MACHINES }} replace>
          {t('liste.aller')}
        </Link>
      )}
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
          <button
            className="btn btn-secondary btn-small"
            onClick={ouvrirRegie}
            aria-haspopup="dialog"
            title={t('bouton.traverseeAide')}
          >
            <span aria-hidden="true">🚆</span> {t('bouton.traversee')}
          </button>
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
      <BandeauTraversee onOuvrirRegie={ouvrirRegie} />
      <main id="main" className="site-main">
        {/* Une page qui plante (ou dont le code manque hors ligne) n'emporte pas tout le site. */}
        <ErreurBoundary key={pathname} repli={<RepliPage />}>
          <Outlet />
        </ErreurBoundary>
      </main>
      <MoteurTraversee />
      <AnnonceTraversee />
      {regieChargee && (
        <ErreurBoundary repli={null}>
          <Suspense fallback={null}>
            <RegieTraversee ouvert={regieOuverte} onFermer={() => setRegieOuverte(false)} />
          </Suspense>
        </ErreurBoundary>
      )}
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
