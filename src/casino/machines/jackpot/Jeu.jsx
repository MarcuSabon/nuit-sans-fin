// Le Jackpot des époques : la chance fait découvrir 3 inventions, le savoir rapporte des jetons.
//  - Lancer coûte 1 jeton. Paire de catégories : +1. Brelan (JACKPOT) : +5.
//  - Question « laquelle est la plus ancienne ? » : +2 si juste. Apprendre est rentable.
//  - Les probabilités affichées sont exactes (énumération), et changent avec la progression.
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { CATEGORIES, getInvention, INVENTIONS } from '../../../data/inventions'
import { usePrefereMoinsDeMouvement } from '../../../hooks/usePrefereMoinsDeMouvement'
import { useProgression } from '../../../hooks/useProgression'
import { useMascotte } from '../../../hooks/useMascotte.js'
import { expliquerSelection, poidsDeDecouverte, tirerInventions } from '../../../ia'
import { probabilitesJackpot } from './probabilites'
import { useContenus } from '../../../i18n/contenus'
import Traduit from '../../../i18n/Traduit'
import { useTraduction } from '../../../i18n/useTraduction'
import FichesInventions from '../../../components/FichesInventions.jsx'

const MISE = 1
const GAIN_QUESTION = 2
const GAIN_PAIRE = 1
const GAIN_BRELAN = 5
const JETONS_SECOURS = 3
const DUREE_ROULEAUX = 900

const pourcent = (p, langue) =>
  `${(p * 100).toLocaleString(langue === 'en' ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 1 })} %`

export default function Jeu() {
  const { jetons, decouvertes, depenserJetons, gagnerJetons, enregistrer } = useProgression()
  const mouvementReduit = usePrefereMoinsDeMouvement()
  const { t, langue } = useTraduction()
  const { invention: traduire, categorie: nomCategorie } = useContenus()
  const { controleur, contexte } = useMascotte()
  const ouvertureId = contexte.ouvertureId

  // phase : 'pret' → 'rouleaux' (animation) → 'question' → 'resultat'
  const [phase, setPhase] = useState('pret')
  const [tirage, setTirage] = useState([])
  const [defilement, setDefilement] = useState([])
  const [message, setMessage] = useState(null)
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
    setMessage(null)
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
      setMessage({ cle: 'jackpot.bravo', id, gain: GAIN_QUESTION })
    } else {
      const bonne = tirage.map(getInvention).find((inv) => inv.annee === plusAncienne)
      setMessage({ cle: 'jackpot.rate', id: bonne.id })
    }
    setPhase('resultat')
    enCours.current = false
  }

  function recevoirSecours() {
    if (!secoursDisponible || secoursCredite.current) return
    secoursCredite.current = true
    gagnerJetons(JETONS_SECOURS)
    setMessage({ cle: 'jackpot.secoursMessage', n: JETONS_SECOURS })
    requestAnimationFrame(() => levier.current?.focus())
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
                  <Traduit className="rouleau-nom" valeur={ti.nom} />
                  <Traduit className="rouleau-detail" valeur={nomCategorie(inv.categorie)} />
                  {inv.fiction && (
                    <span className="souvenir-futur">Souvenir du futur — fiction</span>
                  )}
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

      {phase === 'resultat' && <FichesInventions ref={fiches} ids={tirage} />}

      {phase !== 'rouleaux' && phase !== 'question' && (
        <div className="row">
          {jetons >= MISE ? (
            <button ref={levier} className="btn" onClick={lancer}>
              {t('jackpot.levier', { mise: MISE })}
            </button>
          ) : (
            <button ref={secours} className="btn" onClick={recevoirSecours}>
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
