// « La Roulette du temps » : la chance choisit l'invention, le savoir place le jeton.
//  - Lancer la bille coûte 1 jeton. La roue compte une case par invention du musée ; l'IA
//    choisit où la bille s'arrête (jamais vues d'abord, ratées ensuite).
//  - On voit l'invention, pas son année : on mise sur son époque, parmi 4 parts égales du
//    musée (epoques.js). Bonne époque : +3 jetons. Au hasard : 1 chance sur le nombre
//    d'époques du tapis (4 avec le catalogue actuel), affiché tel quel.
//  - Puis la fiche : année, résumé, source. Mouvement réduit : la roue ne tourne pas.
import { useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES, getInvention, INVENTIONS } from '../../../data/inventions'
import { usePrefereMoinsDeMouvement } from '../../../hooks/usePrefereMoinsDeMouvement'
import { useProgression } from '../../../hooks/useProgression'
import { expliquerSelection, tirerInventions } from '../../../ia'
import { anneeTraduite, useContenus } from '../../../i18n/contenus'
import Traduit from '../../../i18n/Traduit'
import { useTraduction } from '../../../i18n/useTraduction'
import { decouperEpoques, epoqueDe } from './epoques'
import { TEXTES } from './textes'
import './roulette.css'

const MISE = 1
const GAIN = 3
const NB_EPOQUES = 4
const JETONS_SECOURS = 3
const DUREE_TOUR = 2600 // ms, comme la transition CSS de la roue

export default function Jeu() {
  const { jetons, decouvertes, depenserJetons, gagnerJetons, enregistrer } = useProgression()
  const reduit = usePrefereMoinsDeMouvement()
  const { t, langue } = useTraduction(TEXTES)
  const { invention: traduire } = useContenus()
  const epoques = useMemo(() => decouperEpoques(INVENTIONS, NB_EPOQUES), [])

  // phase : 'pret' → 'tourne' → 'mise' (choisir l'époque) → 'resultat'
  const [phase, setPhase] = useState('pret')
  const [tiree, setTiree] = useState(null) // id de l'invention de la case
  const [angle, setAngle] = useState(0) // rotation cumulée de la roue (degrés)
  const [mise, setMise] = useState(null) // index de l'époque misée
  const [message, setMessage] = useState(null)
  const action = useRef(null)
  const premiereCase = useRef(null)

  useEffect(() => {
    if (phase === 'mise') premiereCase.current?.focus()
    else if (phase === 'resultat') action.current?.focus()
  }, [phase])

  // Fin du tour de roue (même durée que la transition CSS).
  useEffect(() => {
    if (phase !== 'tourne') return undefined
    const minuterie = setTimeout(() => setPhase('mise'), reduit ? 0 : DUREE_TOUR)
    return () => clearTimeout(minuterie)
  }, [phase, reduit])

  function lancer() {
    if (!depenserJetons(MISE)) return
    const [id] = tirerInventions(1, decouvertes)
    const i = INVENTIONS.findIndex((inv) => inv.id === id)
    const pas = 360 / INVENTIONS.length
    // La case i s'arrête en haut, sous la bille, après quelques tours.
    const cible = 360 - (i + 0.5) * pas
    setAngle((a) => a - (((a % 360) + 360) % 360) + 360 * 4 + cible)
    setTiree(id)
    setMise(null)
    setMessage(null)
    enregistrer(id, 'vu')
    setPhase('tourne')
  }

  const libelleEpoque = (e) =>
    `${anneeTraduite(e.debut, false, langue)} – ${anneeTraduite(e.fin, false, langue)}`

  function miser(index) {
    const inv = getInvention(tiree)
    const ti = traduire(inv)
    const bonne = epoqueDe(epoques, tiree)
    setMise(index)
    if (index === bonne) {
      gagnerJetons(GAIN)
      enregistrer(tiree, 'reussi')
      setMessage({ cle: 'roulette.gagne', nom: ti.nom.texte, annee: ti.annee, gain: GAIN })
    } else {
      enregistrer(tiree, 'rate')
      setMessage({
        cle: 'roulette.perdu',
        nom: ti.nom.texte,
        annee: ti.annee,
        epoque: libelleEpoque(epoques[bonne]),
      })
    }
    setPhase('resultat')
  }

  const inv = tiree && phase !== 'tourne' ? getInvention(tiree) : null
  const ti = inv ? traduire(inv) : null
  const bonne = phase === 'resultat' ? epoqueDe(epoques, tiree) : -1

  let annonce = ''
  if (phase === 'tourne') annonce = t('roulette.tourne')
  else if (phase === 'mise') annonce = t('roulette.arret', { nom: ti.nom.texte })
  else if (message) annonce = t(message.cle, message)

  return (
    <div className="roulette">
      <p className="hint">{t('roulette.regle', { mise: MISE, gain: GAIN, n: epoques.length })}</p>

      <div className="roulette-plateau">
        <Roue angle={angle} reduit={reduit} />
        <section className="roulette-case" aria-label={t('roulette.case')}>
          {inv ? (
            <>
              <span className="roulette-symbole" aria-hidden="true">
                {CATEGORIES[inv.categorie]?.symbole ?? '✨'}
              </span>
              <Traduit as="p" valeur={ti.nom} className="roulette-nom" />
              {phase === 'resultat' && <p className="roulette-annee">{ti.annee}</p>}
              {inv.fiction && <p className="roulette-futur">{t('roulette.futur')}</p>}
            </>
          ) : (
            <span className="roulette-symbole" aria-hidden="true">
              ?
            </span>
          )}
        </section>
      </div>

      <p role="status" className="jackpot-message">
        {annonce}
      </p>

      {(phase === 'mise' || phase === 'resultat') && (
        <fieldset className="quiz roulette-tapis" disabled={phase === 'resultat'}>
          <legend>{t('roulette.tapis')}</legend>
          {epoques.map((e, i) => (
            <button
              key={e.debut}
              ref={i === 0 ? premiereCase : undefined}
              className={`btn btn-secondary${mise === i ? ' roulette-misee' : ''}${
                bonne === i ? ' roulette-bonne' : ''
              }`}
              aria-pressed={mise === i}
              onClick={() => miser(i)}
            >
              {mise === i && <span aria-hidden="true">🪙 </span>}
              {bonne === i && <span aria-hidden="true">✅ </span>}
              {t('roulette.epoque', {
                debut: anneeTraduite(e.debut, false, langue),
                fin: anneeTraduite(e.fin, false, langue),
                n: e.ids.size,
              })}
            </button>
          ))}
          <p className="hint">{t('roulette.epoques')}</p>
        </fieldset>
      )}

      {phase === 'resultat' && inv && (
        <p className="roulette-fiche">
          <Traduit as="strong" valeur={ti.nom} /> — {ti.annee}, <Traduit valeur={ti.inventeur} /> (
          <Traduit valeur={ti.lieu} />
          ). <Traduit valeur={ti.resume} />{' '}
          {inv.source && (
            <a href={inv.source} target="_blank" rel="noreferrer">
              {t('roulette.enSavoirPlus')}
              <span className="visually-hidden">
                {t('roulette.enSavoirPlusSur', { nom: ti.nom.texte })}
              </span>
            </a>
          )}
        </p>
      )}

      {(phase === 'pret' || phase === 'resultat') && (
        <div className="row">
          {jetons >= MISE ? (
            <button ref={action} className="btn" onClick={lancer}>
              {phase === 'pret'
                ? t('roulette.lancer', { mise: MISE })
                : t('roulette.relancer', { mise: MISE })}
            </button>
          ) : (
            <button
              ref={action}
              className="btn"
              onClick={() => {
                gagnerJetons(JETONS_SECOURS)
                setMessage({ cle: 'roulette.secoursMessage', n: JETONS_SECOURS })
              }}
            >
              {t('roulette.secours', { n: JETONS_SECOURS })}
            </button>
          )}
        </div>
      )}

      <p className="hint">{expliquerSelection(langue)}</p>
    </div>
  )
}

/** La roue : une case par invention (symbole de sa catégorie), la bille en haut. */
function Roue({ angle, reduit }) {
  const n = INVENTIONS.length
  const pas = (2 * Math.PI) / n
  const point = (r, a) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`
  return (
    <svg className="roulette-roue" viewBox="-100 -100 200 200" aria-hidden="true">
      <circle r="98" className="roulette-bord" />
      <g
        style={{
          transform: `rotate(${angle}deg)`,
          transition: reduit ? 'none' : `transform ${DUREE_TOUR}ms cubic-bezier(0.15, 0.6, 0.2, 1)`,
        }}
      >
        {INVENTIONS.map((inv, i) => {
          const a1 = i * pas
          const a2 = (i + 1) * pas
          const milieu = (a1 + a2) / 2
          return (
            <g key={inv.id}>
              <path
                d={`M ${point(52, a1)} L ${point(92, a1)} A 92 92 0 0 1 ${point(92, a2)} L ${point(52, a2)} A 52 52 0 0 0 ${point(52, a1)} Z`}
                className={i % 2 ? 'roulette-poche-a' : 'roulette-poche-b'}
              />
              <text
                transform={`translate(${point(74, milieu).replace(' ', ',')}) rotate(${(milieu * 180) / Math.PI})`}
                className="roulette-poche-symbole"
              >
                {CATEGORIES[inv.categorie]?.symbole ?? '✨'}
              </text>
            </g>
          )
        })}
        <circle r="52" className="roulette-centre" />
        <circle r="14" className="roulette-moyeu" />
      </g>
      {/* La bille, fixe en haut : c'est la roue qui tourne sous elle. */}
      <circle cx="0" cy="-58" r="5" className="roulette-bille" />
      <path d="M -6 -100 L 6 -100 L 0 -90 Z" className="roulette-repere" />
    </svg>
  )
}
