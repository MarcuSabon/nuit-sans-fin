// Carte postale : un petit mot de 280 caractères au plus, déposé dans la boîte d'envoi.
// Sans réseau, il attend sur l'appareil et part tout seul au retour du réseau.
import { useEffect, useRef, useState } from 'react'
import { useTraduction } from '../../../i18n/useTraduction'
import { deposer, LONGUEUR_MAX, useBoiteEnvoi } from '../../../traversee/boiteEnvoi'
import { useReseau } from '../../../traversee/reseau'
import { TEXTES } from './textes'

const STATUTS = {
  attente: { symbole: '⏳', cle: 'carte.attente' },
  envoyee: { symbole: '✅', cle: 'carte.envoyee' },
  locale: { symbole: '📱', cle: 'carte.locale' },
}

export default function CartePostale() {
  const { t, langue } = useTraduction(TEXTES)
  const { cartes } = useBoiteEnvoi()
  const { etat } = useReseau()
  const [texte, setTexte] = useState('')
  const [message, setMessage] = useState('')
  const titre = useRef(null)
  const champ = useRef(null)

  useEffect(() => titre.current?.focus(), [])

  function envoyer(e) {
    e.preventDefault()
    if (!deposer(texte)) {
      champ.current?.focus()
      return
    }
    setTexte('')
    setMessage(t('carte.deposee'))
    champ.current?.focus()
  }

  const heure = (quand) =>
    new Date(quand).toLocaleString(langue === 'en' ? 'en-GB' : 'fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
    })

  return (
    <section className="carte-postale" aria-labelledby="carte-titre">
      <h3 id="carte-titre" ref={titre} tabIndex={-1}>
        <span aria-hidden="true">✉️</span> {t('carte.titre')}
      </h3>
      <p>{t('carte.aide')}</p>
      {etat === 'hors-ligne' && (
        <p className="hint">
          <span aria-hidden="true">📵</span> {t('carte.reseauCoupe')}
        </p>
      )}
      <form onSubmit={envoyer} className="carte-formulaire">
        <label htmlFor="carte-texte">{t('carte.champ')}</label>
        <textarea
          id="carte-texte"
          ref={champ}
          value={texte}
          maxLength={LONGUEUR_MAX}
          rows={4}
          placeholder={t('carte.exemple')}
          aria-describedby="carte-compteur"
          onChange={(e) => setTexte(e.target.value)}
        />
        <p id="carte-compteur" className="hint">
          {t('carte.compteur', { n: texte.length, max: LONGUEUR_MAX })}
        </p>
        <button className="btn" type="submit" aria-disabled={!texte.trim()}>
          <span aria-hidden="true">📮</span> {t('carte.deposer')}
        </button>
      </form>
      <p role="status">{message}</p>

      <h4>{t('carte.boite')}</h4>
      {cartes.length === 0 ? (
        <p className="hint">{t('carte.vide')}</p>
      ) : (
        <ul className="carte-boite">
          {[...cartes].reverse().map((c) => (
            <li key={c.id}>
              <p className="carte-texte">{c.text}</p>
              <p className="hint">
                <span aria-hidden="true">{STATUTS[c.statut]?.symbole}</span>{' '}
                <strong>{t(STATUTS[c.statut]?.cle ?? 'carte.attente')}</strong> ·{' '}
                {heure(c.envoyeeLe ?? c.creeLe)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
