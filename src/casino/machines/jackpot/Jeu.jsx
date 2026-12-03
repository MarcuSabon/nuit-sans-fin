// Le Jackpot des époques : la chance fait découvrir 3 inventions, le savoir rapporte des jetons.
//  - Lancer coûte 1 jeton. Paire de catégories : +1. Brelan (JACKPOT) : +5.
//  - Question « laquelle est la plus ancienne ? » : +2 si juste. Apprendre est rentable.
//  - Les probabilités affichées sont exactes (énumération), et changent avec la progression.
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { CATEGORIES, formaterAnnee, getInvention, INVENTIONS } from '../../../data/inventions'
import { usePrefereMoinsDeMouvement } from '../../../hooks/usePrefereMoinsDeMouvement'
import { useProgression } from '../../../hooks/useProgression'
import { expliquerSelection, poidsDeDecouverte, tirerInventions } from '../../../ia'
import { probabilitesJackpot } from './probabilites'

const MISE = 1
const GAIN_QUESTION = 2
const GAIN_PAIRE = 1
const GAIN_BRELAN = 5
const JETONS_SECOURS = 3
const DUREE_ROULEAUX = 900

const pourcent = (p) => `${(p * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`

export default function Jeu() {
  const { jetons, decouvertes, depenserJetons, gagnerJetons, enregistrer } = useProgression()
  const mouvementReduit = usePrefereMoinsDeMouvement()

  // phase : 'pret' → 'rouleaux' (animation) → 'question' → 'resultat'
  const [phase, setPhase] = useState('pret')
  const [tirage, setTirage] = useState([])
  const [defilement, setDefilement] = useState([])
  const [message, setMessage] = useState('')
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
      setMessage(
        `JACKPOT ! Trois inventions « ${CATEGORIES[categories[0]].nom} » : +${GAIN_BRELAN} jetons.`,
      )
    } else if (memes === 2) {
      gagnerJetons(GAIN_PAIRE)
      setMessage(
        `Paire de catégories : +${GAIN_PAIRE} jeton. À toi : laquelle est la plus ancienne ?`,
      )
    } else {
      setMessage('Les rouleaux sont arrêtés. Laquelle de ces inventions est la plus ancienne ?')
    }
    setPhase('question')
  }

  function lancer() {
    if (!depenserJetons(MISE)) return
    const ids = tirerInventions(3, decouvertes)
    setTirage(ids)
    setMessage('')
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
      setMessage(`Bravo ! ${choisie.nom} est la plus ancienne. +${GAIN_QUESTION} jetons.`)
    } else {
      const bonne = tirage.map(getInvention).find((inv) => inv.annee === plusAncienne)
      setMessage(
        `Raté : la plus ancienne était ${bonne.nom} (${formaterAnnee(bonne.annee, bonne.environ)}).`,
      )
    }
    setPhase('resultat')
  }

  const affiches = phase === 'rouleaux' ? defilement : tirage

  return (
    <div className="jackpot">
      <ol className="rouleaux" aria-label="Rouleaux de la machine" aria-busy={phase === 'rouleaux'}>
        {[0, 1, 2].map((i) => {
          const inv = affiches[i] ? getInvention(affiches[i]) : null
          return (
            <li key={i} className="rouleau">
              {inv ? (
                <>
                  <span className="rouleau-symbole" aria-hidden="true">
                    {CATEGORIES[inv.categorie].symbole}
                  </span>
                  <span className="rouleau-nom">{inv.nom}</span>
                  <span className="rouleau-detail">{CATEGORIES[inv.categorie].nom}</span>
                  {phase === 'resultat' && (
                    <span className="rouleau-annee">{formaterAnnee(inv.annee, inv.environ)}</span>
                  )}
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
        {message}
      </p>

      {phase === 'question' && (
        <fieldset className="quiz">
          <legend>Laquelle est la plus ancienne ? (+{GAIN_QUESTION} jetons si juste)</legend>
          {tirage.map((id, i) => (
            <button
              key={id}
              ref={i === 0 ? premiereReponse : undefined}
              className="btn btn-secondary"
              onClick={() => repondre(id)}
            >
              {getInvention(id).nom}
            </button>
          ))}
        </fieldset>
      )}

      {phase === 'resultat' && (
        <ul className="fiches">
          {tirage.map((id) => {
            const inv = getInvention(id)
            return (
              <li key={id}>
                <strong>{inv.nom}</strong> — {formaterAnnee(inv.annee, inv.environ)},{' '}
                {inv.inventeur} ({inv.lieu}). {inv.resume}{' '}
                {inv.source && (
                  <a href={inv.source} target="_blank" rel="noreferrer">
                    En savoir plus
                    <span className="visually-hidden"> sur {inv.nom} (nouvel onglet)</span>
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
              Tirer le levier ({MISE} jeton)
            </button>
          ) : (
            <button
              ref={levier}
              className="btn"
              onClick={() => {
                gagnerJetons(JETONS_SECOURS)
                setMessage(`La maison t'offre ${JETONS_SECOURS} jetons pour continuer à apprendre.`)
              }}
            >
              Recevoir {JETONS_SECOURS} jetons gratuits
            </button>
          )}
        </div>
      )}

      <p className="hint">
        Chances au prochain tirage : paire {pourcent(probas.paire)}, jackpot{' '}
        {pourcent(probas.brelan)}. {expliquerSelection()}
      </p>
    </div>
  )
}
