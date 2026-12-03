// Carte d'annonce non modale, une par événement : gros symbole, titre, une phrase qui dit ce
// qui change ET ce qui continue de marcher.
//  - Affichée en portail ; si un <dialog> modal est ouvert, elle va DANS ce dialog (sinon son
//    fond la cacherait et elle serait inerte). Détection : MutationObserver sur l'attribut open.
//  - Ne vole jamais le focus. Se ferme seule après 9 s, sauf au survol, au focus, ou si elle
//    propose une action. Échap la ferme (avant le dialog qui est dessous).
//  - Lue par les lecteurs d'écran via une zone aria-live séparée (fixe dans body, doublée
//    dans le dialog ouvert, car le reste de la page y est inerte).
//  - Un changement de langue est annoncé dans les deux langues.
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router'
import { useTraduction } from '../i18n/useTraduction'
import { EVENEMENTS } from './evenements'
import { fermerAnnonce, useTraversee } from './moteur'
import { TEXTES_TRAVERSEE } from './textes'

const DUREE_AFFICHAGE = 9000

function dialogModalOuvert() {
  try {
    return document.querySelector('dialog:modal')
  } catch {
    return document.querySelector('dialog[open]')
  }
}

// Élément où afficher la carte : le dialog modal ouvert, sinon <body>.
function useCible() {
  const [cible, setCible] = useState(() => dialogModalOuvert() ?? document.body)
  useEffect(() => {
    const observateur = new MutationObserver(() => setCible(dialogModalOuvert() ?? document.body))
    observateur.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    })
    return () => observateur.disconnect()
  }, [])
  return cible
}

// Texte lu par les lecteurs d'écran, dans la langue du moment de l'annonce (il n'est pas
// relu si le visiteur change de langue ensuite).
const phrase = (titre) => (/[.!?]$/.test(titre) ? titre : `${titre}.`)

function texteParle(ev, langue) {
  const principal = ev[langue] ?? ev.fr
  const autre = ev[langue === 'fr' ? 'en' : 'fr']
  const texte = `${phrase(principal.titre)} ${principal.texte}`
  return ev.bilingue ? `${texte} ${phrase(autre.titre)} ${autre.texte}` : texte
}

export default function AnnonceTraversee() {
  const { annonce } = useTraversee()
  const cible = useCible()
  const ev = annonce ? EVENEMENTS[annonce.id] : null

  // Échap ferme la carte en premier (phase de capture, avant le <dialog> qui est dessous).
  useEffect(() => {
    if (!ev) return undefined
    const quandTouche = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      fermerAnnonce()
    }
    window.addEventListener('keydown', quandTouche, true)
    return () => window.removeEventListener('keydown', quandTouche, true)
  }, [ev])

  // Le contenu de la zone live est remplacé (clé = n° d'annonce) : chaque annonce est lue.
  const zoneLive = (
    <div className="visually-hidden" aria-live="polite">
      {ev && <p key={annonce.n}>{texteParle(ev, annonce.langue ?? 'fr')}</p>}
    </div>
  )

  return (
    <>
      {createPortal(zoneLive, document.body)}
      {cible !== document.body && createPortal(zoneLive, cible)}
      {ev && createPortal(<CarteAnnonce key={annonce.n} ev={ev} />, cible)}
    </>
  )
}

function CarteAnnonce({ ev }) {
  const { t, langue } = useTraduction(TEXTES_TRAVERSEE)
  const navigate = useNavigate()
  const [survol, setSurvol] = useState(false)
  const [focusDedans, setFocusDedans] = useState(false)
  const autre = langue === 'fr' ? 'en' : 'fr'
  const principal = ev[langue] ?? ev.fr
  const secondaire = ev.bilingue ? ev[autre] : null

  // Fermeture automatique (pas si la carte propose une action, ni pendant survol ou focus).
  useEffect(() => {
    if (ev.action || survol || focusDedans) return undefined
    const minuterie = setTimeout(fermerAnnonce, DUREE_AFFICHAGE)
    return () => clearTimeout(minuterie)
  }, [ev, survol, focusDedans])

  return (
    <section
      className={`annonce-traversee${ev.action ? ' annonce-action' : ''}`}
      aria-labelledby="annonce-traversee-titre"
      onMouseEnter={() => setSurvol(true)}
      onMouseLeave={() => setSurvol(false)}
      onFocus={() => setFocusDedans(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocusDedans(false)
      }}
    >
      <p className="annonce-symbole" aria-hidden="true">
        {ev.symbole}
      </p>
      <div className="annonce-corps">
        <h2 id="annonce-traversee-titre" className="annonce-titre">
          {principal.titre}
          {secondaire && (
            <>
              {' · '}
              <span lang={autre}>{secondaire.titre}</span>
            </>
          )}
        </h2>
        <p className="annonce-texte">{principal.texte}</p>
        {secondaire && (
          <p className="annonce-texte annonce-autre-langue" lang={autre}>
            {secondaire.texte}
          </p>
        )}
        {ev.action === 'famille' && (
          <div className="row">
            <button
              className="btn btn-small"
              onClick={() => {
                fermerAnnonce()
                navigate('/?machine=navette')
              }}
            >
              <span aria-hidden="true">🎲</span> {t('annonce.jouer')}
            </button>
            <button className="btn btn-secondary btn-small" onClick={fermerAnnonce}>
              {t('annonce.plusTard')}
            </button>
          </div>
        )}
      </div>
      <button
        className="annonce-fermer"
        onClick={fermerAnnonce}
        aria-label={t('annonce.fermer')}
        title={t('annonce.fermer')}
      >
        <span aria-hidden="true">✕</span>
      </button>
    </section>
  )
}
