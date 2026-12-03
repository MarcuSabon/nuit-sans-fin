// Le Jackpot des époques : la chance fait découvrir 3 inventions, le savoir rapporte des jetons.
//  - Lancer coûte 1 jeton. Paire de catégories : +1. Brelan (JACKPOT) : +5.
//  - Question « laquelle est la plus ancienne ? » : +2 si juste. Apprendre est rentable.
//  - Les probabilités affichées sont exactes (énumération), et changent avec la progression.
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { CATEGORIES, getInvention, INVENTIONS } from '../../../data/inventions'
import { usePrefereMoinsDeMouvement } from '../../../hooks/usePrefereMoinsDeMouvement'
import { useProgression } from '../../../hooks/useProgression'
import { expliquerSelection, poidsDeDecouverte, tirerInventions } from '../../../ia'
import { useContenus } from '../../../i18n/contenus'
import Traduit from '../../../i18n/Traduit'
import { useTraduction } from '../../../i18n/useTraduction'
import { probabilitesJackpot } from './probabilites'

const MISE = 1
const GAIN_QUESTION = 2
const GAIN_PAIRE = 1
const GAIN_BRELAN = 5
const JETONS_SECOURS = 3
const DUREE_ROULEAUX = 900

const pourcent = (p, langue) =>
  langue === 'en'
    ? `${(p * 100).toLocaleString('en-GB', { maximumFractionDigits: 1 })}%`
    : `${(p * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`

export default function Jeu() {
  const { jetons, decouvertes, depenserJetons, gagnerJetons, enregistrer } = useProgression()
  const mouvementReduit = usePrefereMoinsDeMouvement()
  const { t, langue } = useTraduction()
  const { invention: traduire, categorie: nomCategorie } = useContenus()

  // phase : 'pret' → 'rouleaux' (animation) → 'question' → 'resultat'
  const [phase, setPhase] = useState('pret')
  const [tirage, setTirage] = useState([])
  const [defilement, setDefilement] = useState([])
  // Le message est gardé sous forme de clé : il suit un changement de langue en cours de partie.
  const [message, setMessage] = useState(null)
  const levier = useRef(null)
  const premiereReponse = useRef(null)

  // Accessibilité : le focus clavier suit le jeu (sinon il tombe hors du panneau quand le
  // bouton cliqué disparaît) — première réponse quand les rouleaux s'arrêtent, puis le levier.
  useEffect(() => {
    if (phase === 'question') premiereReponse.current?.focus()
    if (phase === 'resultat') levier.current?.focus()
  }, [phase])

  const probas = useMemo(() => probabilitesJackpot(poidsDeDecouverte(decouvertes)), [decouvertes])

  function arreterRouleaux(ids) {
    ids.forEach((id) => enregistrer(id, 'vu'))
    const categories = ids.map((id) => getInvention(id).categorie)
    const memes = Math.max(...categories.map((cat) => categories.filter((x) => x === cat).length))
    if (memes === 3) {
      gagnerJetons(GAIN_BRELAN)
      setMessage({ cle: 'jackpot.brelan', categorie: categories[0], gain: GAIN_BRELAN })
    } else if (memes === 2) {
      gagnerJetons(GAIN_PAIRE)
      setMessage({ cle: 'jackpot.paire', gain: GAIN_PAIRE })
    } else {
      setMessage({ cle: 'jackpot.arret' })
    }
    setPhase('question')
  }

  function lancer() {
    if (!depenserJetons(MISE)) return
    const ids = tirerInventions(3, decouvertes)
    setTirage(ids)
    setMessage(null)
    if (mouvementReduit) arreterRouleaux(ids)
    else setPhase('rouleaux')
  }

  // Fin d'animation : lit toujours l'état le plus récent, sans relancer l'effet (React 19).
  const surArretRouleaux = useEffectEvent(() => arreterRouleaux(tirage))

  // Animation des rouleaux (désactivée si le visiteur préfère moins de mouvement).
  useEffect(() => {
    if (phase !== 'rouleaux') return undefined
    const hasard = () => INVENTIONS[Math.floor(Math.random() * INVENTIONS.length)].id
    const defiler = setInterval(() => setDefilement([hasard(), hasard(), hasard()]), 90)
    const arret = setTimeout(surArretRouleaux, DUREE_ROULEAUX)
    return () => {
      clearInterval(defiler)
      clearTimeout(arret)
    }
  }, [phase])

  function repondre(id) {
    const plusAncienne = Math.min(...tirage.map((t) => getInvention(t).annee))
    const choisie = getInvention(id)
    const juste = choisie.annee === plusAncienne
    tirage.forEach((t) => enregistrer(t, juste ? 'reussi' : 'rate'))
    if (juste) {
      gagnerJetons(GAIN_QUESTION)
      setMessage({ cle: 'jackpot.bravo', id, gain: GAIN_QUESTION })
    } else {
      const bonne = tirage.map(getInvention).find((inv) => inv.annee === plusAncienne)
      setMessage({ cle: 'jackpot.rate', id: bonne.id })
    }
    setPhase('resultat')
  }

  const affiches = phase === 'rouleaux' ? defilement : tirage

  // Texte du message dans la langue courante (noms d'inventions et de catégories compris).
  function texteMessage() {
    if (!message) return ''
    const { cle, id, categorie, ...vars } = message
    if (id) {
      const ti = traduire(getInvention(id))
      Object.assign(vars, { nom: ti.nom.texte, annee: ti.annee })
    }
    if (categorie) vars.categorie = nomCategorie(categorie).texte
    return t(cle, vars)
  }

  return (
    <div className="jackpot">
      <ol className="rouleaux" aria-label={t('jackpot.rouleaux')} aria-busy={phase === 'rouleaux'}>
        {[0, 1, 2].map((i) => {
          const inv = affiches[i] ? getInvention(affiches[i]) : null
          const ti = inv ? traduire(inv) : null
          return (
            <li key={i} className="rouleau">
              {inv ? (
                <>
                  <span className="rouleau-symbole" aria-hidden="true">
                    {CATEGORIES[inv.categorie].symbole}
                  </span>
                  <Traduit valeur={ti.nom} className="rouleau-nom" />
                  <Traduit valeur={nomCategorie(inv.categorie)} className="rouleau-detail" />
                  {phase === 'resultat' && <span className="rouleau-annee">{ti.annee}</span>}
                </>
              ) : (
                <span className="rouleau-symbole" aria-hidden="true">
                  ?
                </span>
              )}
            </li>
          )
        })}
      </ol>

      <p role="status" className="jackpot-message">
        {texteMessage()}
      </p>

      {phase === 'question' && (
        <fieldset className="quiz">
          <legend>{t('jackpot.question', { gain: GAIN_QUESTION })}</legend>
          {tirage.map((id, i) => (
            <button
              key={id}
              ref={i === 0 ? premiereReponse : undefined}
              className="btn btn-secondary"
              onClick={() => repondre(id)}
              lang={traduire(getInvention(id)).nom.lang}
            >
              {traduire(getInvention(id)).nom.texte}
            </button>
          ))}
        </fieldset>
      )}

      {phase === 'resultat' && (
        <ul className="fiches">
          {tirage.map((id) => {
            const inv = getInvention(id)
            const ti = traduire(inv)
            return (
              <li key={id}>
                <Traduit as="strong" valeur={ti.nom} /> — {ti.annee},{' '}
                <Traduit valeur={ti.inventeur} /> (<Traduit valeur={ti.lieu} />
                ). <Traduit valeur={ti.resume} />{' '}
                {inv.source && (
                  <a href={inv.source} target="_blank" rel="noreferrer">
                    {t('jackpot.enSavoirPlus')}
                    <span className="visually-hidden">
                      {t('jackpot.enSavoirPlusSur', { nom: ti.nom.texte })}
                    </span>
                  </a>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {phase !== 'rouleaux' && phase !== 'question' && (
        <div className="row">
          {jetons >= MISE ? (
            <button ref={levier} className="btn" onClick={lancer}>
              {t('jackpot.levier', { mise: MISE })}
            </button>
          ) : (
            <button
              ref={levier}
              className="btn"
              onClick={() => {
                gagnerJetons(JETONS_SECOURS)
                setMessage({ cle: 'jackpot.secoursMessage', n: JETONS_SECOURS })
              }}
            >
              {t('jackpot.secours', { n: JETONS_SECOURS })}
            </button>
          )}
        </div>
      )}

      <p className="hint">
        {t('jackpot.chances', {
          paire: pourcent(probas.paire, langue),
          brelan: pourcent(probas.brelan, langue),
        })}{' '}
        {expliquerSelection(langue)}
      </p>
    </div>
  )
}
