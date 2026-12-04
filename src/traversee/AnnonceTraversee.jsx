// Petite carte d'événement, en bas à gauche : symbole, titre, une phrase qui dit ce qui
// change ET ce qui continue de marcher. Discrète et non modale :
//  - une seule à la fois : l'annonce du scénario passe avant les surprises (aleatoires.js) ;
//  - jamais pendant qu'un jeu (ou une conversation) est ouvert : elle attend sa fermeture.
//    Dans l'arrivée en navette, elle attend aussi la fin des annonces du conducteur et de la
//    frontière (train.js : message) ; déjà affichée, elle reste, et ces annonces attendent ;
//  - si un autre <dialog> modal est ouvert (tableau de bord), elle va dedans (sinon son fond
//    la cacherait et elle serait inerte). Détection : MutationObserver sur l'attribut open ;
//  - « Pause en famille » ne s'affiche que dans le train (la table de jeu y est) ;
//  - ne vole jamais le focus. Se ferme seule après 6 s, sauf si elle propose une action, et
//    pas pendant le survol ou quand le focus est dedans. Échap la ferme quand le focus y est ;
//  - lue par les lecteurs d'écran via une zone aria-live séparée (fixe dans body, doublée
//    dans le dialog ouvert, car le reste de la page y est inerte). Un changement de langue
//    est annoncé dans les deux langues.
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useProgression } from '../hooks/useProgression'
import { useTraduction } from '../i18n/useTraduction'
import { ouvrirFamille, signalerCarte, useTrain } from './arrivee/train'
import {
  ANNONCES_CONDUCTEUR,
  DEVINETTES,
  EVENEMENTS_ALEATOIRES,
  fermerAleatoire,
  repondreDevinette,
  useAleatoires,
} from './aleatoires'
import { useEcran } from './ecran'
import { EVENEMENTS } from './evenements'
import { fermerAnnonce, useTraversee } from './moteur'
import { TEXTES_TRAVERSEE } from './textes'

const DUREE_AFFICHAGE = 6000

const phrase = (titre) => (/[.!?…]$/.test(titre) ? titre : `${titre}.`)

// Contenu d'une carte, quelle que soit son origine (scénario ou surprise).
function contenuScenario(annonce) {
  const ev = EVENEMENTS[annonce.id]
  return {
    cle: `s${annonce.n}`,
    symbole: ev.symbole,
    action: ev.action ?? null,
    bilingue: Boolean(ev.bilingue),
    langueAnnonce: annonce.langue ?? 'fr',
    texte: (langue) => ev[langue] ?? ev.fr,
    fermer: fermerAnnonce,
  }
}

function contenuSurprise(courant) {
  const ev = EVENEMENTS_ALEATOIRES[courant.id]
  return {
    cle: `a${courant.n}`,
    symbole: ev.symbole,
    action: ev.action ?? null,
    bilingue: false,
    surprise: courant,
    texte: (langue) => {
      const base = ev[langue] ?? ev.fr
      if (courant.id === 'conducteur') {
        return { titre: base.titre, texte: ANNONCES_CONDUCTEUR[courant.variante][langue] }
      }
      return base
    },
    fermer: fermerAleatoire,
  }
}

export default function AnnonceTraversee() {
  const { annonce } = useTraversee()
  const { courant } = useAleatoires()
  const { langue } = useTraduction()
  const { dansLeTrain, message } = useTrain()
  const ecran = useEcran()

  // Une annonce réservée au train, hors du train : on la retire sans l'afficher.
  const horsDuTrain = Boolean(annonce && EVENEMENTS[annonce.id]?.dansLeTrain && !dansLeTrain)
  useEffect(() => {
    if (horsDuTrain) fermerAnnonce()
  }, [horsDuTrain])

  const contenu =
    annonce && EVENEMENTS[annonce.id] && !horsDuTrain
      ? contenuScenario(annonce)
      : courant
        ? contenuSurprise(courant)
        : null
  // Pendant un jeu ou une conversation, l'annonce attend leur fin ; pendant une annonce de
  // l'arrivée aussi, sauf si la carte était déjà affichée (une seule chose à la fois).
  const [affichee, setAffichee] = useState(null)
  const enAttente =
    contenu &&
    (ecran.jeu || message === 'conversation' || (message === 'annonce' && affichee !== contenu.cle))
  const visible = contenu && !enAttente ? contenu : null
  const cleVisible = visible?.cle ?? null
  if (affichee !== cleVisible) setAffichee(cleVisible)
  useEffect(() => {
    signalerCarte(Boolean(cleVisible))
  }, [cleVisible])
  useEffect(() => () => signalerCarte(false), [])
  // Un dialog fermé ou retiré entre-temps ne compte plus.
  const cible = ecran.modal?.isConnected && ecran.modal.open ? ecran.modal : document.body

  // Échap ferme la carte quand le focus y est (phase de capture, avant le <dialog> dessous).
  useEffect(() => {
    if (!visible) return undefined
    const quandTouche = (e) => {
      if (e.key !== 'Escape') return
      if (!(e.target instanceof Element && e.target.closest('.annonce-traversee'))) return
      e.preventDefault()
      e.stopPropagation()
      visible.fermer()
    }
    window.addEventListener('keydown', quandTouche, true)
    return () => window.removeEventListener('keydown', quandTouche, true)
  }, [visible])

  // Texte lu, dans la langue du moment de l'annonce (pas relu si la langue change ensuite).
  let parle = ''
  if (visible) {
    const l = visible.langueAnnonce ?? langue
    const principal = visible.texte(l)
    parle = `${phrase(principal.titre)} ${principal.texte}`
    if (visible.bilingue) {
      const autre = visible.texte(l === 'fr' ? 'en' : 'fr')
      parle += ` ${phrase(autre.titre)} ${autre.texte}`
    }
    if (visible.surprise?.id === 'friandises') {
      parle += ` ${DEVINETTES[visible.surprise.variante][l].question}`
    }
  }

  // Le contenu de la zone live est remplacé (clé = n° de carte) : chaque carte est lue.
  const zoneLive = (
    <div className="visually-hidden" aria-live="polite">
      {visible && <p key={visible.cle}>{parle}</p>}
    </div>
  )

  return (
    <>
      {createPortal(zoneLive, document.body)}
      {cible !== document.body && createPortal(zoneLive, cible)}
      {visible && createPortal(<CarteAnnonce key={visible.cle} contenu={visible} />, cible)}
    </>
  )
}

function CarteAnnonce({ contenu }) {
  const { t, langue } = useTraduction(TEXTES_TRAVERSEE)
  const [survol, setSurvol] = useState(false)
  const [focusDedans, setFocusDedans] = useState(false)
  const autre = langue === 'fr' ? 'en' : 'fr'
  const principal = contenu.texte(langue)
  const secondaire = contenu.bilingue ? contenu.texte(autre) : null
  const devinette = contenu.surprise?.id === 'friandises' ? contenu.surprise : null
  const repondu = devinette && devinette.reponse !== null
  // Une devinette sans réponse, ou une invitation, garde la carte ouverte.
  const attendUneAction = Boolean((devinette && !repondu) || contenu.action === 'famille')

  useEffect(() => {
    if (attendUneAction || survol || focusDedans) return undefined
    const minuterie = setTimeout(contenu.fermer, DUREE_AFFICHAGE)
    return () => clearTimeout(minuterie)
  }, [contenu, attendUneAction, survol, focusDedans])

  return (
    <section
      className={`annonce-traversee${attendUneAction ? ' annonce-action' : ''}`}
      aria-labelledby="annonce-traversee-titre"
      onMouseEnter={() => setSurvol(true)}
      onMouseLeave={() => setSurvol(false)}
      onFocus={() => setFocusDedans(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocusDedans(false)
      }}
    >
      <p className="annonce-symbole" aria-hidden="true">
        {contenu.symbole}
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
        {devinette && <Devinette devinette={devinette} />}
        {contenu.action === 'famille' && (
          <div className="row">
            <button
              className="btn btn-small"
              onClick={() => {
                contenu.fermer()
                ouvrirFamille()
              }}
            >
              <span aria-hidden="true">🎲</span> {t('annonce.famille')}
            </button>
            <button className="btn btn-secondary btn-small" onClick={contenu.fermer}>
              {t('annonce.plusTard')}
            </button>
          </div>
        )}
      </div>
      <button
        className="annonce-fermer"
        onClick={contenu.fermer}
        aria-label={t('annonce.fermer')}
        title={t('annonce.fermer')}
      >
        <span aria-hidden="true">✕</span>
      </button>
    </section>
  )
}

// Devinette du chariot de friandises : trois choix, +1 jeton si c'est juste.
function Devinette({ devinette }) {
  const { t, langue } = useTraduction(TEXTES_TRAVERSEE)
  const { gagnerJetons } = useProgression()
  const d = DEVINETTES[devinette.variante]
  const texte = d[langue] ?? d.fr
  const repondu = devinette.reponse !== null
  const juste = repondu && devinette.reponse === d.bonne

  function repondre(i) {
    if (repondreDevinette(i)) gagnerJetons(1)
  }

  return (
    <div className="annonce-devinette">
      <p className="annonce-question">{texte.question}</p>
      <div className="row">
        {texte.choix.map((choix, i) => (
          <button
            key={choix}
            className={`btn btn-small${repondu && i === d.bonne ? '' : ' btn-secondary'}`}
            aria-disabled={repondu}
            onClick={() => !repondu && repondre(i)}
          >
            {repondu && i === d.bonne && <span aria-hidden="true">✓ </span>}
            {choix}
          </button>
        ))}
      </div>
      <p className="annonce-texte" role="status">
        {repondu && (
          <>
            <strong>{juste ? t('devinette.bravo') : t('devinette.rate')}</strong>{' '}
            {texte.explication}
          </>
        )}
      </p>
    </div>
  )
}
