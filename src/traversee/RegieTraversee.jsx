// Tableau de bord de la traversée (un <dialog>) : choisir le trajet et la vitesse, embarquer,
// préparer le voyage, mettre en pause, sauter au prochain événement, déclencher chaque
// événement à la main, lire le journal. Le jury peut tout montrer en une minute.
import { useEffect, useRef, useState } from 'react'
import { useTraduction } from '../i18n/useTraduction'
import { declencherAleatoire } from './aleatoires'
import { EVENEMENTS, EVENEMENTS_MANUELS, texteEvenement } from './evenements'
import {
  declencher,
  demarrer,
  evenementSuivant,
  mettreEnPause,
  reprendre,
  terminer,
  useTraversee,
} from './moteur'
import { preparerVoyage, usePreparation, verifierPreparation } from './preparation'
import { chronologie, PARCOURS_DEFAUT } from './scenario'
import { TEXTES_TRAVERSEE } from './textes'

const NOMS_PARCOURS = {
  'aller-retour': 'regie.allerRetour',
  aller: 'regie.aller',
  retour: 'regie.retour',
}

export default function RegieTraversee({ ouvert, onFermer }) {
  const dialogue = useRef(null)
  const focusAvant = useRef(null)
  const embarquer = useRef(null)
  const pause = useRef(null)
  const { t, langue } = useTraduction(TEXTES_TRAVERSEE)
  const traversee = useTraversee()
  const [parcours, setParcours] = useState(PARCOURS_DEFAUT)
  const [vitesse, setVitesse] = useState('demo')

  useEffect(() => {
    const d = dialogue.current
    if (!d) return
    if (ouvert && !d.open) {
      focusAvant.current = document.activeElement
      d.showModal()
      verifierPreparation()
    } else if (!ouvert && d.open) {
      d.close()
    }
  }, [ouvert])

  // Le focus suit l'état : quand « Embarquer » disparaît, il va sur « Pause », et inversement.
  const actifAvant = useRef(traversee.active)
  useEffect(() => {
    if (actifAvant.current === traversee.active) return
    actifAvant.current = traversee.active
    if (!dialogue.current?.open) return
    if (traversee.active) pause.current?.focus()
    else embarquer.current?.focus()
  }, [traversee.active])

  function quandFerme() {
    onFermer()
    if (focusAvant.current?.isConnected) focusAvant.current.focus()
  }

  const nomEvenement = (id) => texteEvenement(id, langue).titre
  const prochain = traversee.active
    ? chronologie(traversee.parcours, traversee.vitesse)[traversee.index]
    : null

  return (
    <dialog
      ref={dialogue}
      className="regie-traversee"
      aria-labelledby="regie-titre"
      onClose={quandFerme}
    >
      <header className="panneau-entete">
        <h2 id="regie-titre">
          <span aria-hidden="true">🚆</span> {t('regie.titre')}
        </h2>
        <button className="btn btn-secondary btn-small" onClick={() => dialogue.current?.close()}>
          {t('regie.fermer')} <span aria-hidden="true">✕</span>
        </button>
      </header>
      <p className="hint">{t('regie.intro')}</p>

      {ouvert && (
        <>
          {!traversee.active ? (
            <form
              className="regie-depart"
              onSubmit={(e) => {
                e.preventDefault()
                demarrer({ parcours, vitesse })
              }}
            >
              <fieldset>
                <legend>{t('regie.trajet')}</legend>
                {Object.entries(NOMS_PARCOURS).map(([valeur, cle]) => (
                  <label key={valeur} className="choix">
                    <input
                      type="radio"
                      name="parcours"
                      value={valeur}
                      checked={parcours === valeur}
                      onChange={() => setParcours(valeur)}
                    />
                    {t(cle)}
                  </label>
                ))}
              </fieldset>
              <fieldset>
                <legend>{t('regie.vitesse')}</legend>
                {['demo', 'reelle'].map((valeur) => (
                  <label key={valeur} className="choix">
                    <input
                      type="radio"
                      name="vitesse"
                      value={valeur}
                      checked={vitesse === valeur}
                      onChange={() => setVitesse(valeur)}
                    />
                    {t(`regie.${valeur}`)}
                  </label>
                ))}
              </fieldset>
              <button ref={embarquer} className="btn" type="submit">
                <span aria-hidden="true">🎫</span> {t('regie.embarquer')}
              </button>
            </form>
          ) : (
            <div className="regie-commandes">
              <p>
                {t('regie.enCours', {
                  trajet: t(NOMS_PARCOURS[traversee.parcours]),
                  vitesse: t(
                    traversee.vitesse === 'demo' ? 'regie.vitesseDemo' : 'regie.vitesseReelle',
                  ),
                })}{' '}
                {prochain
                  ? t('regie.prochain', { nom: nomEvenement(prochain.id) })
                  : t('regie.aucunProchain')}
              </p>
              <div className="row">
                <button
                  ref={pause}
                  className="btn btn-secondary"
                  onClick={traversee.pauseDepuis ? reprendre : mettreEnPause}
                >
                  <span aria-hidden="true">{traversee.pauseDepuis ? '▶️' : '⏸️'}</span>{' '}
                  {traversee.pauseDepuis ? t('regie.reprendre') : t('regie.pause')}
                </button>
                <button className="btn" onClick={evenementSuivant} aria-disabled={!prochain}>
                  <span aria-hidden="true">⏭️</span> {t('regie.suivant')}
                </button>
                <button className="btn btn-secondary" onClick={terminer}>
                  <span aria-hidden="true">⏹️</span> {t('regie.terminer')}
                </button>
              </div>
            </div>
          )}

          <Preparation />

          <section aria-labelledby="regie-manuels">
            <h3 id="regie-manuels">{t('regie.manuels')}</h3>
            <p className="hint">{t('regie.manuelsAide')}</p>
            <ul className="regie-evenements">
              {EVENEMENTS_MANUELS.map((id) => (
                <li key={id}>
                  <button className="btn btn-secondary btn-small" onClick={() => declencher(id)}>
                    <span aria-hidden="true">{EVENEMENTS[id].symbole}</span> {nomEvenement(id)}
                  </button>
                </li>
              ))}
              <li>
                <button
                  className="btn btn-secondary btn-small"
                  onClick={() => declencherAleatoire()}
                >
                  <span aria-hidden="true">🎁</span> {t('regie.surprise')}
                </button>
              </li>
            </ul>
          </section>

          <section aria-labelledby="regie-journal">
            <h3 id="regie-journal">{t('regie.journal')}</h3>
            {traversee.journal.length === 0 ? (
              <p className="hint">{t('regie.journalVide')}</p>
            ) : (
              <ol className="regie-journal" reversed>
                {[...traversee.journal].reverse().map((entree) => (
                  <li key={`${entree.quand}-${entree.id}`}>
                    <time dateTime={new Date(entree.quand).toISOString()}>
                      {new Date(entree.quand).toLocaleTimeString(
                        langue === 'en' ? 'en-GB' : 'fr-FR',
                      )}
                    </time>{' '}
                    <span aria-hidden="true">{EVENEMENTS[entree.id]?.symbole}</span>{' '}
                    {nomEvenement(entree.id)}{' '}
                    {entree.manuel && <span className="hint">{t('regie.manuel')}</span>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </dialog>
  )
}

function octets(n, t) {
  return n >= 1_000_000
    ? t('unite.mo', { n: (n / 1_000_000).toFixed(1) })
    : t('unite.ko', { n: Math.max(1, Math.round(n / 1000)) })
}

function Preparation() {
  const { t } = useTraduction(TEXTES_TRAVERSEE)
  const { statut, fait, total } = usePreparation()
  const enCours = statut === 'en-cours'

  return (
    <section aria-labelledby="regie-preparer" className="regie-preparer">
      <h3 id="regie-preparer">
        <span aria-hidden="true">🧳</span> {t('preparer.titre')}
      </h3>
      <p className="hint">{t('preparer.aide')}</p>
      {statut === 'indisponible' ? (
        <p>{t('preparer.indisponible')}</p>
      ) : (
        <>
          <div className="row regie-preparer-ligne">
            <button className="btn btn-secondary" onClick={preparerVoyage} aria-disabled={enCours}>
              {enCours ? t('preparer.enCours') : t('preparer.bouton')}
            </button>
            {total > 0 && (
              <progress
                max={total}
                value={fait}
                aria-label={t('preparer.titre')}
                aria-valuetext={t('preparer.progression', {
                  fait: octets(fait, t),
                  total: octets(total, t),
                })}
              />
            )}
            {total > 0 && (
              <span className="hint">
                {t('preparer.progression', { fait: octets(fait, t), total: octets(total, t) })}
              </span>
            )}
          </div>
          <p role="status">
            {statut === 'pret' && (
              <>
                <span aria-hidden="true">✅</span> {t('preparer.pret')}
              </>
            )}
            {statut === 'a-faire' && t('preparer.aFaire', { manque: octets(total - fait, t) })}
            {statut === 'erreur' && t('preparer.erreur')}
          </p>
        </>
      )}
    </section>
  )
}
