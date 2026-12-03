// Le Jackpot des époques : la chance fait découvrir 3 inventions, le savoir rapporte des jetons.
//  - Lancer coûte 1 jeton. Paire de catégories : +1. Brelan (JACKPOT) : +5.
//  - Question « laquelle est la plus ancienne ? » : +2 si juste. Apprendre est rentable.
//  - Les probabilités affichées sont exactes (énumération), et changent avec la progression.
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { CATEGORIES, formaterAnnee, getInvention, INVENTIONS } from '../../../data/inventions'
import { usePrefereMoinsDeMouvement } from '../../../hooks/usePrefereMoinsDeMouvement'
import { useProgression } from '../../../hooks/useProgression'
import { useMascotte } from '../../../hooks/useMascotte.js'
import { expliquerSelection, poidsDeDecouverte, tirerInventions } from '../../../ia'
import { probabilitesJackpot } from './probabilites'
import FichesInventions from '../../../components/FichesInventions.jsx'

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
  const { controleur, contexte } = useMascotte()
  const ouvertureId = contexte.ouvertureId

  // phase : 'pret' → 'rouleaux' (animation) → 'question' → 'resultat'
  const [phase, setPhase] = useState('pret')
  const [tirage, setTirage] = useState([])
  const [defilement, setDefilement] = useState([])
  const [message, setMessage] = useState('')
  const levier = useRef(null)
  const premiereReponse = useRef(null)
  const secours = useRef(null)
  const fiches = useRef(null)
  const partie = useRef(null)
  const reponseAcceptee = useRef(false)
  const enCours = useRef(false)
  const resultat = useRef(null)
  const evenementEnAttente = useRef(null)
  const episodeSecours = useRef(0)
  const avaitBesoin = useRef(false)
  const secoursCredite = useRef(false)
  const rouleauxArretes = useRef(false)
  const secoursDisponible = jetons < MISE && ['pret', 'resultat'].includes(phase)

  useEffect(() => {
    if (
      !controleur.publierEtatJeu({
        ouvertureId,
        phase,
        partieId: partie.current,
        resultat: resultat.current,
        secoursDisponible,
      })
    )
      return
    if (evenementEnAttente.current && phase === 'resultat') {
      const evenement = evenementEnAttente.current
      evenementEnAttente.current = null
      // Un blocage est prioritaire au résultat lorsque les deux arrivent ensemble.
      if (!secoursDisponible) controleur.signalerEvenement(evenement)
    }
    if (secoursDisponible && !avaitBesoin.current) {
      episodeSecours.current++
      controleur.signalerEvenement({
        id: `secours:${ouvertureId}:${episodeSecours.current}`,
        type: 'solde-insuffisant',
        ouvertureId,
        machineId: 'jackpot',
      })
    }
    avaitBesoin.current = secoursDisponible
  }, [controleur, ouvertureId, phase, secoursDisponible])

  useEffect(() => {
    const retirerSecours = controleur.enregistrerAction('atteindre-secours', (actuel) => {
      if (
        actuel.ouvertureId !== ouvertureId ||
        !actuel.secoursDisponible ||
        !secours.current?.isConnected
      )
        return false
      secours.current.focus()
      return true
    })
    const retirerFiches = controleur.enregistrerAction('relire-inventions', (actuel) => {
      if (
        actuel.ouvertureId !== ouvertureId ||
        actuel.partieId !== partie.current ||
        actuel.phase !== 'resultat' ||
        !fiches.current?.isConnected
      )
        return false
      fiches.current.focus()
      return true
    })
    return () => {
      retirerSecours()
      retirerFiches()
    }
  }, [controleur, ouvertureId])

  // Accessibilité : le focus clavier suit le jeu (sinon il tombe hors du panneau quand le
  // bouton cliqué disparaît) — première réponse quand les rouleaux s'arrêtent, puis le levier.
  useEffect(() => {
    if (phase === 'question') premiereReponse.current?.focus()
    if (phase === 'resultat') levier.current?.focus()
  }, [phase])

  const probas = useMemo(() => probabilitesJackpot(poidsDeDecouverte(decouvertes)), [decouvertes])

  function arreterRouleaux(ids) {
    if (rouleauxArretes.current) return
    rouleauxArretes.current = true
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
    if (enCours.current || !['pret', 'resultat'].includes(phase)) return
    if (!depenserJetons(MISE)) return
    enCours.current = true
    partie.current = crypto.randomUUID()
    reponseAcceptee.current = false
    resultat.current = null
    secoursCredite.current = false
    rouleauxArretes.current = false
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
    if (mouvementReduit) {
      const arretImmediat = setTimeout(surArretRouleaux, 0)
      return () => clearTimeout(arretImmediat)
    }
    const hasard = () => INVENTIONS[Math.floor(Math.random() * INVENTIONS.length)].id
    const defiler = setInterval(() => setDefilement([hasard(), hasard(), hasard()]), 90)
    const arret = setTimeout(surArretRouleaux, DUREE_ROULEAUX)
    return () => {
      clearInterval(defiler)
      clearTimeout(arret)
    }
  }, [phase, mouvementReduit])

  function repondre(id) {
    if (phase !== 'question' || reponseAcceptee.current || !tirage.includes(id)) return
    reponseAcceptee.current = true
    const plusAncienne = Math.min(...tirage.map((t) => getInvention(t).annee))
    const choisie = getInvention(id)
    const juste = choisie.annee === plusAncienne
    resultat.current = juste ? 'reussi' : 'rate'
    evenementEnAttente.current = {
      id: `reponse:${ouvertureId}:${partie.current}`,
      type: 'reponse-validee',
      ouvertureId,
      machineId: 'jackpot',
      partieId: partie.current,
      resultat: resultat.current,
      inventionsIds: [...tirage],
      choixId: id,
      bonneReponseId: juste ? id : tirage.find((t) => getInvention(t).annee === plusAncienne),
    }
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
    enCours.current = false
  }

  function recevoirSecours() {
    if (!secoursDisponible || secoursCredite.current) return
    secoursCredite.current = true
    gagnerJetons(JETONS_SECOURS)
    setMessage(`La maison t'offre ${JETONS_SECOURS} jetons pour continuer à apprendre.`)
    requestAnimationFrame(() => levier.current?.focus())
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
                  {inv.fiction && (
                    <span className="souvenir-futur">Souvenir du futur — fiction</span>
                  )}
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

      {phase === 'resultat' && <FichesInventions ref={fiches} ids={tirage} />}

      {phase !== 'rouleaux' && phase !== 'question' && (
        <div className="row">
          {jetons >= MISE ? (
            <button ref={levier} className="btn" onClick={lancer}>
              Tirer le levier ({MISE} jeton)
            </button>
          ) : (
            <button ref={secours} className="btn" onClick={recevoirSecours}>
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
