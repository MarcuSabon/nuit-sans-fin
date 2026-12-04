// « Plus tôt ou plus tard ? » : un blackjack chronologique.
//  - Une donne coûte 1 jeton : 6 cartes-inventions choisies par l'IA (jamais vues d'abord).
//  - La première est retournée avec son année ; pour chaque suivante, on dit si elle est plus
//    ancienne ou plus récente que la carte retournée. +1 jeton par bonne réponse ; les 5 justes
//    d'affilée : +3 de plus. Une erreur arrête la donne.
//  - Avant chaque choix, les chances exactes au hasard (selon les cartes encore dans le paquet).
//  - À la fin, toutes les cartes vues sont remises dans l'ordre, avec leur fiche.
import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, getInvention } from '../../../data/inventions'
import { useProgression } from '../../../hooks/useProgression'
import { expliquerSelection, tirerInventions } from '../../../ia'
import { useContenus } from '../../../i18n/contenus'
import Traduit from '../../../i18n/Traduit'
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES } from './textes'
import './cartes.css'

const MISE = 1
const GAIN = 1
const BONUS = 3
const TAILLE_PAQUET = 6
const JETONS_SECOURS = 3

export default function Jeu() {
  const { jetons, decouvertes, depenserJetons, gagnerJetons, enregistrer } = useProgression()
  const { t, langue } = useTraduction(TEXTES)
  const { invention: traduire } = useContenus()

  // phase : 'pret' → 'jeu' (une carte à placer) → 'fin'
  const [phase, setPhase] = useState('pret')
  const [paquet, setPaquet] = useState([]) // ids, dans l'ordre de la donne
  const [position, setPosition] = useState(0) // index de la carte retournée
  const [justes, setJustes] = useState(0)
  const [message, setMessage] = useState(null) // { cle, ...variables }
  const action = useRef(null)
  const premiereReponse = useRef(null)

  // Le focus suit le jeu : sur la première réponse, puis sur le bouton de nouvelle donne.
  useEffect(() => {
    if (phase === 'jeu') premiereReponse.current?.focus()
    else if (phase === 'fin') action.current?.focus()
  }, [phase, position])

  function distribuer() {
    if (!depenserJetons(MISE)) return
    const ids = tirerInventions(TAILLE_PAQUET, decouvertes)
    enregistrer(ids[0], 'vu')
    setPaquet(ids)
    setPosition(0)
    setJustes(0)
    setMessage(null)
    setPhase(ids.length > 1 ? 'jeu' : 'fin')
  }

  const reference = paquet[position] ? getInvention(paquet[position]) : null
  const suivante = paquet[position + 1] ? getInvention(paquet[position + 1]) : null

  function repondre(plusAncienne) {
    const juste =
      suivante.annee === reference.annee || plusAncienne === suivante.annee < reference.annee
    const ts = traduire(suivante)
    enregistrer(suivante.id, juste ? 'reussi' : 'rate')
    if (!juste) {
      setMessage({ cle: 'cartes.rate', nom: ts.nom.texte, annee: ts.annee })
      setPosition(position + 1)
      setPhase('fin')
      return
    }
    gagnerJetons(GAIN)
    setJustes(justes + 1)
    if (position + 2 >= paquet.length) {
      gagnerJetons(BONUS)
      setMessage({ cle: 'cartes.sansFaute', bonus: BONUS })
      setPosition(position + 1)
      setPhase('fin')
      return
    }
    setMessage({ cle: 'cartes.juste', nom: ts.nom.texte, annee: ts.annee, gain: GAIN })
    setPosition(position + 1)
  }

  // Chances au hasard : cartes encore dans le paquet (la suivante comprise), comparées à la
  // carte retournée. Le visiteur ne voit pas le paquet : c'est la vraie probabilité pour lui.
  const restantes = phase === 'jeu' ? paquet.slice(position + 1).map(getInvention) : []
  const anciennes = restantes.filter((inv) => inv.annee < reference.annee).length

  const vues = paquet
    .slice(0, position + 1)
    .map(getInvention)
    .sort((a, b) => a.annee - b.annee)

  return (
    <div className="cartes">
      <p className="hint">
        {t('cartes.regle', { mise: MISE, gain: GAIN, bonus: BONUS, n: TAILLE_PAQUET - 1 })}
      </p>

      {phase === 'jeu' && (
        <>
          <div className="cartes-table">
            <Carte inv={reference} titre={t('cartes.reference')} traduire={traduire} t={t} />
            <Carte inv={suivante} titre={t('cartes.suivante')} traduire={traduire} t={t} cachee />
          </div>
          <fieldset className="quiz">
            <legend>{t('cartes.question', { nom: traduire(reference).nom.texte })}</legend>
            <div className="cartes-choix">
              <button
                ref={premiereReponse}
                className="btn btn-secondary"
                onClick={() => repondre(true)}
              >
                <span aria-hidden="true">⬅️</span> {t('cartes.plusAncienne')}
              </button>
              <button className="btn btn-secondary" onClick={() => repondre(false)}>
                {t('cartes.plusRecente')} <span aria-hidden="true">➡️</span>
              </button>
            </div>
          </fieldset>
          <p className="hint">
            {t('cartes.chances', {
              anciennes,
              recentes: restantes.length - anciennes,
              total: restantes.length,
            })}
          </p>
        </>
      )}

      <p role="status" className="jackpot-message">
        {message && t(message.cle, message)}
        {phase === 'fin' && <> {t('cartes.score', { n: justes, total: paquet.length - 1 })}</>}
      </p>

      {phase === 'fin' && vues.length > 0 && (
        <>
          <h3 className="cartes-titre-ordre">{t('cartes.ordre')}</h3>
          <ol className="fiches">
            {vues.map((inv) => {
              const ti = traduire(inv)
              return (
                <li key={inv.id}>
                  <Traduit as="strong" valeur={ti.nom} /> — {ti.annee}
                  {inv.fiction && (
                    <span className="cartes-futur"> · {t('cartes.futur')}</span>
                  )}. <Traduit valeur={ti.resume} />{' '}
                  {inv.source && (
                    <a href={inv.source} target="_blank" rel="noreferrer">
                      {t('cartes.enSavoirPlus')}
                      <span className="visually-hidden">
                        {t('cartes.enSavoirPlusSur', { nom: ti.nom.texte })}
                      </span>
                    </a>
                  )}
                </li>
              )
            })}
          </ol>
        </>
      )}

      {phase !== 'jeu' && (
        <div className="row">
          {jetons >= MISE ? (
            <button ref={action} className="btn" onClick={distribuer}>
              {phase === 'pret'
                ? t('cartes.distribuer', { mise: MISE })
                : t('cartes.rejouer', { mise: MISE })}
            </button>
          ) : (
            <button
              ref={action}
              className="btn"
              onClick={() => {
                gagnerJetons(JETONS_SECOURS)
                setMessage({ cle: 'cartes.secoursMessage', n: JETONS_SECOURS })
              }}
            >
              {t('cartes.secours', { n: JETONS_SECOURS })}
            </button>
          )}
        </div>
      )}

      <p className="hint">{expliquerSelection(langue)}</p>
    </div>
  )
}

/** Une carte-invention : symbole, nom, catégorie, et l'année (ou « année cachée »). */
function Carte({ inv, titre, traduire, t, cachee = false }) {
  const ti = traduire(inv)
  return (
    <section className={`carte${cachee ? ' carte-cachee' : ''}`} aria-label={titre}>
      <p className="carte-titre">{titre}</p>
      <span className="carte-symbole" aria-hidden="true">
        {CATEGORIES[inv.categorie]?.symbole ?? '✨'}
      </span>
      <Traduit as="p" valeur={ti.nom} className="carte-nom" />
      <p className="carte-annee">{cachee ? t('cartes.cachee') : ti.annee}</p>
      {inv.fiction && <p className="carte-futur">{t('cartes.futur')}</p>}
    </section>
  )
}
