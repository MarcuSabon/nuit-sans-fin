// Chasse au trésor du Shuttle : 8 défis tirés parmi 16, à trouver sans quitter sa place.
// Chaque défi est écrit dans les deux langues. +4 jetons une fois la chasse complète.
import { useEffect, useRef, useState } from 'react'
import { useProgression } from '../../../hooks/useProgression'
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES } from './textes'

const NOMBRE = 8
const GAIN_CHASSE = 4
// Les cases se cochent sur parole : les 4 jetons ne sont versés qu'une fois par visite
// (sinon « Nouvelle chasse » en boucle donnerait des jetons sans rien apprendre, AGENTS.md §2).
let chasseRecompensee = false

const DEFIS = [
  ['bleu', '🔵', 'Quelque chose de bleu', 'Something blue'],
  ['anglais', '🔤', 'Un mot écrit en anglais', 'A word written in English'],
  ['baille', '🥱', 'Quelqu’un qui bâille', 'Someone yawning'],
  ['rire', '😂', 'Faire rire quelqu’un', 'Make someone laugh'],
  [
    'identique',
    '🔁',
    'Un mot identique en français et en anglais (comme « train »)',
    'A word that is the same in French and English (like “train”)',
  ],
  ['rond', '⚪', 'Quelque chose de rond', 'Something round'],
  ['lunettes', '👓', 'Quelqu’un qui porte des lunettes', 'Someone wearing glasses'],
  ['sept', '7️⃣', 'Le chiffre 7 écrit quelque part', 'The number 7 written somewhere'],
  ['rouge', '🚗', 'Une voiture rouge', 'A red car'],
  ['pictogramme', '🪧', 'Un panneau avec un pictogramme', 'A sign with a pictogram'],
  ['compter', '🔢', 'Compter jusqu’à 10 dans l’autre langue', 'Count to 10 in the other language'],
  ['animal', '🧸', 'Un animal (vrai, dessiné ou en peluche)', 'An animal (real, drawn or cuddly)'],
  ['s', '🔠', 'Quelque chose qui commence par « S »', 'Something starting with “S”'],
  ['bonjour', '👋', 'Dire bonjour dans trois langues', 'Say hello in three languages'],
  ['chanson', '🎵', 'Fredonner une chanson tout bas', 'Hum a song very quietly'],
  [
    'sortie',
    '🚪',
    'Repérer le panneau de la sortie de secours la plus proche',
    'Spot the sign for the nearest emergency exit',
  ],
].map(([id, emoji, fr, en]) => ({ id, emoji, fr, en }))

function tirerDefis() {
  const copie = [...DEFIS]
  for (let i = copie.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie.slice(0, NOMBRE)
}

export default function Chasse() {
  const { t, langue } = useTraduction(TEXTES)
  const { gagnerJetons } = useProgression()
  const [defis, setDefis] = useState(tirerDefis)
  const [trouves, setTrouves] = useState(() => new Set())
  const [bonus, setBonus] = useState(() => new Set())
  const [message, setMessage] = useState('') // clé de texte : suit la langue
  const titre = useRef(null)
  const autre = langue === 'fr' ? 'en' : 'fr'

  useEffect(() => titre.current?.focus(), [])

  function basculer(ensemble, setEnsemble, id) {
    const suivant = new Set(ensemble)
    if (suivant.has(id)) suivant.delete(id)
    else suivant.add(id)
    setEnsemble(suivant)
    return suivant
  }

  function trouver(id) {
    const suivant = basculer(trouves, setTrouves, id)
    if (suivant.size === defis.length) {
      if (!chasseRecompensee) {
        gagnerJetons(GAIN_CHASSE)
        chasseRecompensee = true
        setMessage('chasse.complete')
      } else {
        setMessage('chasse.dejaComplete')
      }
    } else {
      setMessage('')
    }
  }

  function nouvelleChasse() {
    setDefis(tirerDefis())
    setTrouves(new Set())
    setBonus(new Set())
    setMessage('')
    titre.current?.focus()
  }

  return (
    <section className="chasse" aria-labelledby="chasse-titre">
      <h3 id="chasse-titre" ref={titre} tabIndex={-1}>
        <span aria-hidden="true">🔎</span> {t('chasse.titre')}
      </h3>
      <p>{t('chasse.regles')}</p>
      <p className="chasse-securite">
        <span aria-hidden="true">⚠️</span> <strong>{t('chasse.securite')}</strong>
      </p>
      <p className="hint">
        {t('chasse.progression', { n: trouves.size, total: defis.length, bonus: bonus.size })}
      </p>
      <ul className="chasse-defis">
        {defis.map((d) => {
          const trouve = trouves.has(d.id)
          return (
            <li key={d.id} className={`chasse-defi${trouve ? ' trouve' : ''}`}>
              <span className="chasse-emoji" aria-hidden="true">
                {d.emoji}
              </span>
              <span className="chasse-texte">
                <span id={`defi-${d.id}`}>{d[langue]}</span>
                <span className="chasse-autre" lang={autre}>
                  {d[autre]}
                </span>
              </span>
              <span className="chasse-boutons">
                <button
                  className="btn btn-secondary btn-small"
                  aria-pressed={trouve}
                  aria-describedby={`defi-${d.id}`}
                  onClick={() => trouver(d.id)}
                >
                  <span aria-hidden="true">{trouve ? '✅' : '⬜'}</span> {t('chasse.trouve')}
                </button>
                <button
                  className="btn btn-secondary btn-small"
                  aria-pressed={bonus.has(d.id)}
                  aria-describedby={`defi-${d.id}`}
                  onClick={() => basculer(bonus, setBonus, d.id)}
                >
                  <span aria-hidden="true">{bonus.has(d.id) ? '⭐' : '☆'}</span> {t('chasse.bonus')}
                </button>
              </span>
            </li>
          )
        })}
      </ul>
      <p role="status" className="jackpot-message">
        {message && t(message)}
      </p>
      <button className="btn" onClick={nouvelleChasse}>
        <span aria-hidden="true">🔁</span> {t('chasse.nouvelle')}
      </button>
    </section>
  )
}
