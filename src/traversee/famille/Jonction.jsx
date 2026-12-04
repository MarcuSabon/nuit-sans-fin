// La Jonction (pause en famille, à la table de jeu du wagon) : jeu bilingue et coopératif. L'équipe France (depuis Coquelles) et la Team UK
// (depuis Folkestone) creusent chacune leur moitié du tunnel. Défi croisé : chaque équipe
// répond dans la langue de l'autre. Bonne réponse = +1 segment et +1 jeton ; on gagne
// ensemble à 12 segments (+3 jetons). Une erreur n'est jamais punie : explication, tour suivant.
import { useEffect, useRef, useState } from 'react'
import { useProgression } from '../../hooks/useProgression'
import { useTraduction } from '../../i18n/useTraduction'
import CoupeTunnel, { SEGMENTS } from './CoupeTunnel'
import { creerGenerateur } from './questions'
import { TEXTES } from './textes'

const GAIN_REPONSE = 1
const GAIN_JONCTION = 3
// Langue du défi (celle de l'autre équipe) et langue de l'équipe (pour l'indice).
const LANGUE_DEFI = { fr: 'en', uk: 'fr' }
const LANGUE_EQUIPE = { fr: 'fr', uk: 'en' }
const DRAPEAU = { fr: '🇫🇷', uk: '🇬🇧' }

export default function Jonction({ fermer }) {
  const { t } = useTraduction(TEXTES)
  const { gagnerJetons, enregistrer } = useProgression()
  // phase : 'reglages' → 'question' ⇄ 'reponse' → 'fin'
  const [phase, setPhase] = useState('reglages')
  const [noms, setNoms] = useState({ fr: '', uk: '' })
  const [niveau, setNiveau] = useState('petits')
  const [segments, setSegments] = useState({ fr: 0, uk: 0 })
  const [tour, setTour] = useState('fr')
  const [question, setQuestion] = useState(null)
  const [choisie, setChoisie] = useState(null)
  const [indice, setIndice] = useState(false)
  const [gains, setGains] = useState(0)
  const generateur = useRef(null)
  const titre = useRef(null)
  const premiereReponse = useRef(null)
  const boutonSuivant = useRef(null)
  const titreFin = useRef(null)

  // Le focus suit les phases du jeu (comme dans le Jackpot) : il ne tombe jamais hors du panneau.
  useEffect(() => {
    if (phase === 'reglages') titre.current?.focus()
    if (phase === 'question') premiereReponse.current?.focus()
    if (phase === 'reponse') boutonSuivant.current?.focus()
    if (phase === 'fin') titreFin.current?.focus()
  }, [phase, question])

  const nom = (equipe) =>
    noms[equipe].trim() || t(equipe === 'fr' ? 'jonction.nomFr' : 'jonction.nomUk')
  const total = segments.fr + segments.uk

  function poserQuestion(equipe) {
    let q = generateur.current.suivante()
    if (!q) {
      // Toutes les questions ont été vues : on repart d'un nouveau tirage.
      generateur.current = creerGenerateur(niveau)
      q = generateur.current.suivante()
    }
    setTour(equipe)
    setQuestion(q)
    setChoisie(null)
    setIndice(false)
    setPhase('question')
  }

  function commencer(e) {
    e.preventDefault()
    generateur.current = creerGenerateur(niveau)
    setSegments({ fr: 0, uk: 0 })
    setGains(0)
    poserQuestion('fr')
  }

  function repondre(i) {
    const juste = i === question.bonne
    question.inventions?.forEach((id) => enregistrer(id, juste ? 'reussi' : 'rate'))
    if (juste) {
      setSegments((s) => ({ ...s, [tour]: s[tour] + 1 }))
      gagnerJetons(GAIN_REPONSE)
      setGains((g) => g + GAIN_REPONSE)
    }
    setChoisie(i)
    setPhase('reponse')
  }

  function suivant() {
    if (total >= SEGMENTS) {
      gagnerJetons(GAIN_JONCTION)
      setGains((g) => g + GAIN_JONCTION)
      setPhase('fin')
      return
    }
    poserQuestion(tour === 'fr' ? 'uk' : 'fr')
  }

  const etatTexte = t('jonction.etat', {
    fr: segments.fr,
    uk: segments.uk,
    nomFr: nom('fr'),
    nomUk: nom('uk'),
    reste: Math.max(0, SEGMENTS - total),
  })

  if (phase === 'reglages') {
    return (
      <section className="jonction" aria-labelledby="jonction-titre">
        <h3 id="jonction-titre" ref={titre} tabIndex={-1}>
          <span aria-hidden="true">🚇</span> {t('jonction.titre')}
        </h3>
        <p>{t('jonction.regles')}</p>
        <form className="jonction-reglages" onSubmit={commencer}>
          {['fr', 'uk'].map((equipe) => (
            <div key={equipe} className="champ">
              <label htmlFor={`jonction-nom-${equipe}`}>
                <span aria-hidden="true">{DRAPEAU[equipe]}</span>{' '}
                {t(equipe === 'fr' ? 'jonction.equipeFr' : 'jonction.equipeUk')}
              </label>
              <input
                id={`jonction-nom-${equipe}`}
                value={noms[equipe]}
                placeholder={t(equipe === 'fr' ? 'jonction.nomFr' : 'jonction.nomUk')}
                maxLength={24}
                autoComplete="off"
                onChange={(e) => setNoms((n) => ({ ...n, [equipe]: e.target.value }))}
              />
            </div>
          ))}
          <fieldset>
            <legend>{t('jonction.niveau')}</legend>
            {['petits', 'grands'].map((valeur) => (
              <label key={valeur} className="choix">
                <input
                  type="radio"
                  name="jonction-niveau"
                  value={valeur}
                  checked={niveau === valeur}
                  onChange={() => setNiveau(valeur)}
                />
                {t(`jonction.${valeur}`)}
              </label>
            ))}
          </fieldset>
          <button className="btn" type="submit">
            <span aria-hidden="true">⛏️</span> {t('jonction.commencer')}
          </button>
        </form>
      </section>
    )
  }

  if (phase === 'fin') {
    return (
      <section className="jonction" aria-labelledby="jonction-fin">
        <h3 id="jonction-fin" ref={titreFin} tabIndex={-1}>
          <span aria-hidden="true">🤝</span> {t('jonction.finTitre')}
        </h3>
        <CoupeTunnel fr={segments.fr} uk={segments.uk} />
        <p>{t('jonction.finTexte')}</p>
        <p role="status">
          <span aria-hidden="true">🪙</span> <strong>{t('jonction.gains', { n: gains })}</strong>
        </p>
        <div className="row">
          <button className="btn" onClick={() => setPhase('reglages')}>
            <span aria-hidden="true">🔁</span> {t('jonction.rejouer')}
          </button>
          <button className="btn btn-secondary" onClick={fermer}>
            <span aria-hidden="true">🚆</span> {t('famille.retour')}
          </button>
        </div>
      </section>
    )
  }

  const L = LANGUE_DEFI[tour]
  const M = LANGUE_EQUIPE[tour]
  const juste = choisie === question.bonne

  return (
    <section className="jonction" aria-labelledby="jonction-titre-jeu">
      <h3 id="jonction-titre-jeu">
        <span aria-hidden="true">🚇</span> {t('jonction.titre')}
      </h3>
      <figure className="jonction-coupe">
        <CoupeTunnel fr={segments.fr} uk={segments.uk} />
        <figcaption>
          <span className="visually-hidden">{t('jonction.coupe')}. </span>
          {etatTexte}
        </figcaption>
      </figure>

      <p className={`jonction-tour jonction-tour-${tour}`}>
        <span aria-hidden="true">{DRAPEAU[tour]}</span>{' '}
        {t('jonction.tour', {
          equipe: nom(tour),
          langue: t(L === 'en' ? 'jonction.enAnglais' : 'jonction.enFrancais'),
        })}
      </p>

      {phase === 'question' && (
        <>
          <fieldset className="quiz">
            <legend lang={L}>
              {question.question[L]}
              {/* L'emoji est lu ici par les lecteurs d'écran, et dessiné en grand ci-dessous. */}
              {question.illustration && (
                <span className="visually-hidden"> {question.illustration}</span>
              )}
            </legend>
            {question.illustration && (
              <p className="jonction-illustration" aria-hidden="true">
                {question.illustration}
              </p>
            )}
            {question.choix.map((c, i) => (
              <button
                key={i}
                ref={i === 0 ? premiereReponse : undefined}
                className="btn btn-secondary"
                lang={L}
                onClick={() => repondre(i)}
              >
                {c[L]}
              </button>
            ))}
          </fieldset>
          <button
            className="btn btn-secondary btn-small"
            aria-expanded={indice}
            aria-controls="jonction-indice"
            onClick={() => setIndice((v) => !v)}
          >
            <span aria-hidden="true">💡</span> {t('jonction.indice')}
          </button>
          <div id="jonction-indice" className="jonction-indice" hidden={!indice} lang={M}>
            <p>
              <strong>{t('jonction.indiceTitre')}</strong> {question.indice[M]}
            </p>
            {question.indiceChoix && (
              <ul>
                {question.choix.map((c, i) => (
                  <li key={i}>
                    <span lang={L}>{c[L]}</span> = {c[M]}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {phase === 'reponse' && (
        <>
          <p role="status" className="jonction-resultat">
            <span aria-hidden="true">{juste ? '✅' : '💡'}</span>{' '}
            {juste
              ? t('jonction.bravo', { equipe: nom(tour) })
              : t('jonction.rate', { reponse: question.choix[question.bonne][L] })}
          </p>
          <div className="savais">
            <p>
              <strong>{t('jonction.savais')}</strong>
            </p>
            <p lang="fr">
              <span aria-hidden="true">🇫🇷</span> {question.savais.fr}
            </p>
            <p lang="en">
              <span aria-hidden="true">🇬🇧</span> {question.savais.en}
            </p>
          </div>
          <button ref={boutonSuivant} className="btn" onClick={suivant}>
            {total >= SEGMENTS ? (
              <>
                <span aria-hidden="true">🤝</span> {t('jonction.voirJonction')}
              </>
            ) : (
              <>
                {t('jonction.suivant')} <span aria-hidden="true">→</span>
              </>
            )}
          </button>
        </>
      )}
    </section>
  )
}
