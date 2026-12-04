// « La Roue de la fortune » : la roue tire un thème, puis une visite guidée de 3 souvenirs.
//  - Tourner est gratuit. Une part par catégorie du musée ; le croupier (IA, parts.js) agrandit
//    les thèmes aimés. La taille exacte de chaque part est affichée avant de tourner.
//  - Visite guidée : jusqu'à 3 inventions du thème, les jamais vues d'abord ; +1 jeton par
//    souvenir jamais vu. Puis une question (la plus ancienne) : +2 jetons si juste.
//  - Mouvement réduit : la roue ne tourne pas, le thème s'affiche aussitôt.
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { CATEGORIES, getInvention, INVENTIONS } from '../../../data/inventions'
import { useMascotte } from '../../../hooks/useMascotte.js'
import { usePrefereMoinsDeMouvement } from '../../../hooks/usePrefereMoinsDeMouvement'
import { useProgression } from '../../../hooks/useProgression'
import { expliquerSelection } from '../../../ia'
import { useContenus } from '../../../i18n/contenus'
import Traduit from '../../../i18n/Traduit'
import { useTraduction } from '../../../i18n/useTraduction'
import { partsDeLaRoue, tirerPart, visiteGuidee } from './parts'
import { TEXTES } from './textes'
import './roue.css'

const GAIN_VISITE = 1
const GAIN_QUESTION = 2
const TAILLE_VISITE = 3
const DUREE_TOUR = 3000 // ms, comme la transition CSS

const pourcent = (p, langue) =>
  langue === 'en' ? `${Math.round(p * 100)}%` : `${Math.round(p * 100).toLocaleString('fr-FR')} %`

export default function Jeu() {
  const { decouvertes, gagnerJetons, enregistrer } = useProgression()
  const { controleur, contexte } = useMascotte()
  const reduit = usePrefereMoinsDeMouvement()
  const { t, langue } = useTraduction(TEXTES)
  const { invention: traduire, categorie: nomCategorie } = useContenus()
  const ouvertureId = contexte.ouvertureId

  // phase : 'pret' → 'tourne' → 'visite' (un souvenir à la fois) → 'question' → 'fin'
  const [phase, setPhase] = useState('pret')

  useEffect(() => {
    controleur.publierEtatJeu({
      ouvertureId,
      phase,
      partieId: null,
      secoursDisponible: false,
    })
  }, [controleur, ouvertureId, phase])
  const partsActuelles = useMemo(
    () => partsDeLaRoue(INVENTIONS, CATEGORIES, decouvertes),
    [decouvertes],
  )
  // Pendant un tour, la roue garde ses parts (une réussite ne la redessine pas en route).
  const [partsTour, setPartsTour] = useState(null)
  const parts = partsTour ?? partsActuelles
  const [angle, setAngle] = useState(0)
  const [theme, setTheme] = useState(null) // catégorie tirée
  const [visite, setVisite] = useState([]) // ids
  const [nouveaux, setNouveaux] = useState([]) // ids jamais vus au moment du tirage
  const [etape, setEtape] = useState(0)
  const [message, setMessage] = useState(null)
  const action = useRef(null)

  // Le focus suit la visite : sur le bouton principal de chaque étape.
  useEffect(() => {
    if (phase !== 'tourne') action.current?.focus()
  }, [phase, etape])

  function montrer(i, ids = visite, neufs = nouveaux) {
    setEtape(i)
    const id = ids[i]
    if (!id) return
    if (neufs.includes(id)) gagnerJetons(GAIN_VISITE)
    enregistrer(id, 'vu')
  }

  function tourner() {
    const figees = partsActuelles
    const i = tirerPart(figees)
    // Centre de la part i (en degrés depuis le haut), un peu de hasard dans la part.
    const debut = figees.slice(0, i).reduce((s, p) => s + p.part, 0) * 360
    const largeur = figees[i].part * 360
    const arret = debut + largeur * (0.2 + Math.random() * 0.6)
    setAngle((a) => a - (((a % 360) + 360) % 360) + 360 * 5 + (360 - arret))
    const categorie = figees[i].categorie
    const ids = visiteGuidee(INVENTIONS, categorie, decouvertes, TAILLE_VISITE)
    setPartsTour(figees)
    setTheme(categorie)
    setVisite(ids)
    setNouveaux(ids.filter((id) => !decouvertes[id]))
    setEtape(0)
    setMessage(null)
    setPhase('tourne')
  }

  // Fin du tour : la visite commence par le premier souvenir (lit l'état de ce tour).
  const finDuTour = useEffectEvent(() => {
    setPartsTour(null)
    montrer(0)
    setPhase('visite')
  })
  useEffect(() => {
    if (phase !== 'tourne') return undefined
    const minuterie = setTimeout(finDuTour, reduit ? 0 : DUREE_TOUR)
    return () => clearTimeout(minuterie)
  }, [phase, reduit])

  function suivant() {
    if (etape + 1 < visite.length) montrer(etape + 1)
    else if (visite.length >= 2) setPhase('question')
    else {
      setMessage({ cle: 'roue.finVisite' })
      setPhase('fin')
    }
  }

  function repondre(id) {
    const invs = visite.map(getInvention)
    const plusAncienne = Math.min(...invs.map((inv) => inv.annee))
    const juste = getInvention(id).annee === plusAncienne
    visite.forEach((v) => enregistrer(v, juste ? 'reussi' : 'rate'))
    if (juste) {
      gagnerJetons(GAIN_QUESTION)
      setMessage({
        cle: 'roue.bravo',
        nom: traduire(getInvention(id)).nom.texte,
        gain: GAIN_QUESTION,
      })
    } else {
      const bonne = traduire(invs.find((inv) => inv.annee === plusAncienne))
      setMessage({ cle: 'roue.rate', nom: bonne.nom.texte, annee: bonne.annee })
    }
    setPhase('fin')
  }

  const nomTheme = theme ? nomCategorie(theme) : null
  const courant = phase === 'visite' && visite[etape] ? getInvention(visite[etape]) : null

  let annonce = ''
  if (phase === 'tourne') annonce = t('roue.tourne')
  else if (phase === 'visite' && etape === 0) annonce = t('roue.theme', { nom: nomTheme.texte })
  else if (message) annonce = t(message.cle, message)

  return (
    <div className="roue">
      <p className="hint">
        {t('roue.regle', { gainVisite: GAIN_VISITE, gainQuestion: GAIN_QUESTION })}
      </p>

      <div className="roue-plateau">
        <Roue parts={parts} angle={angle} reduit={reduit} />
        <section className="roue-legende" aria-labelledby="roue-parts">
          <h3 id="roue-parts">{t('roue.parts')}</h3>
          <ul>
            {parts.map((p, i) => (
              <li
                key={p.categorie}
                className={theme === p.categorie && phase !== 'tourne' ? 'roue-tiree' : ''}
              >
                <span className={`roue-pastille roue-teinte-${i % 6}`} aria-hidden="true">
                  {CATEGORIES[p.categorie].symbole}
                </span>{' '}
                {t('roue.part', {
                  nom: nomCategorie(p.categorie).texte,
                  pourcent: pourcent(p.part, langue),
                })}
                {theme === p.categorie && phase !== 'tourne' && phase !== 'pret' && (
                  <span aria-hidden="true"> ◀</span>
                )}
              </li>
            ))}
          </ul>
          <p className="hint">{t('roue.ia')}</p>
        </section>
      </div>

      <p role="status" className="jackpot-message">
        {annonce}
      </p>

      {courant && (
        <article className="roue-souvenir" aria-labelledby="roue-souvenir-titre">
          <p className="roue-etape">
            {t('roue.souvenir', { i: etape + 1, n: visite.length })}
            {nouveaux.includes(courant.id) && (
              <strong> · {t('roue.nouveau', { gain: GAIN_VISITE })}</strong>
            )}
          </p>
          <Fiche inv={courant} traduire={traduire} t={t} titreId="roue-souvenir-titre" />
        </article>
      )}

      {phase === 'question' && (
        <fieldset className="quiz">
          <legend>{t('roue.question', { gain: GAIN_QUESTION })}</legend>
          {visite.map((id, i) => {
            const ti = traduire(getInvention(id))
            return (
              <button
                key={id}
                ref={i === 0 ? action : undefined}
                className="btn btn-secondary"
                onClick={() => repondre(id)}
                lang={ti.nom.lang}
              >
                {ti.nom.texte}
              </button>
            )
          })}
        </fieldset>
      )}

      {phase === 'fin' && (
        <ul className="fiches">
          {visite.map((id) => (
            <li key={id}>
              <Fiche inv={getInvention(id)} traduire={traduire} t={t} court />
            </li>
          ))}
        </ul>
      )}

      <div className="row">
        {phase === 'visite' && (
          <button ref={action} className="btn" onClick={suivant}>
            {etape + 1 < visite.length || visite.length < 2
              ? t('roue.suivant')
              : t('roue.versQuestion')}
          </button>
        )}
        {(phase === 'pret' || phase === 'fin') && (
          <button ref={action} className="btn" onClick={tourner}>
            {phase === 'pret' ? t('roue.tourner') : t('roue.retourner')}
          </button>
        )}
      </div>

      <p className="hint">{expliquerSelection(langue)}</p>
    </div>
  )
}

/** Fiche d'un souvenir : nom, année, inventeur, lieu, résumé, source. */
function Fiche({ inv, traduire, t, titreId, court = false }) {
  const ti = traduire(inv)
  return (
    <>
      <Traduit as={court ? 'strong' : 'h3'} valeur={ti.nom} id={titreId} />
      {court ? ' — ' : null}
      <span className={court ? '' : 'roue-meta'}>
        {CATEGORIES[inv.categorie]?.symbole} {ti.annee}, <Traduit valeur={ti.inventeur} /> (
        <Traduit valeur={ti.lieu} />){inv.fiction && <em> · {t('roue.futur')}</em>}
      </span>
      {court ? '. ' : null}
      <Traduit as={court ? 'span' : 'p'} valeur={ti.resume} />{' '}
      {inv.source && (
        <a href={inv.source} target="_blank" rel="noreferrer">
          {t('roue.enSavoirPlus')}
          <span className="visually-hidden">
            {t('roue.enSavoirPlusSur', { nom: ti.nom.texte })}
          </span>
        </a>
      )}
    </>
  )
}

/** La roue : une part par thème, à la taille affichée dans la légende ; le repère en haut. */
function Roue({ parts, angle, reduit }) {
  const point = (r, a) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`
  // Début de chaque part (fraction du tour, depuis le haut).
  const debuts = parts.map((_, i) => parts.slice(0, i).reduce((s, p) => s + p.part, 0))
  return (
    <svg className="roue-svg" viewBox="-100 -100 200 200" aria-hidden="true">
      <circle r="98" className="roue-bord" />
      <g
        style={{
          transform: `rotate(${angle}deg)`,
          transition: reduit
            ? 'none'
            : `transform ${DUREE_TOUR}ms cubic-bezier(0.12, 0.6, 0.15, 1)`,
        }}
      >
        {parts.map((p, i) => {
          const a1 = debuts[i] * 2 * Math.PI
          const a2 = (debuts[i] + p.part) * 2 * Math.PI
          const milieu = (a1 + a2) / 2
          const grand = a2 - a1 > Math.PI ? 1 : 0
          return (
            <g key={p.categorie}>
              <path
                d={
                  parts.length === 1
                    ? 'M 0 -92 A 92 92 0 1 1 0 92 A 92 92 0 1 1 0 -92 Z'
                    : `M 0 0 L ${point(92, a1)} A 92 92 0 ${grand} 1 ${point(92, a2)} Z`
                }
                className={`roue-teinte-${i % 6}`}
              />
              <text
                transform={`translate(${point(64, milieu).replace(' ', ',')})`}
                className="roue-symbole"
              >
                {CATEGORIES[p.categorie]?.symbole}
              </text>
            </g>
          )
        })}
        <circle r="12" className="roue-moyeu" />
      </g>
      <path d="M -8 -100 L 8 -100 L 0 -84 Z" className="roue-repere" />
    </svg>
  )
}
