// Dialogue avec un personnage du casino : <dialog> natif (focus piégé, Échap pour fermer).
// Ses répliques viennent de src/data/personnages.js ; ses actions peuvent ouvrir une machine,
// emmener à une machine, ou servir une invention choisie par l'IA selon la progression.
import { useEffect, useRef, useState } from 'react'
import { MACHINES } from '../casino/machines/registre'
import { PERSONNAGES } from '../casino/plan'
import { dialogueTraduit } from '../data/personnages'
import { CATEGORIES, INVENTIONS, getInvention } from '../data/inventions'
import { useProgression } from '../hooks/useProgression'
import { useContenus } from '../i18n/contenus'
import Traduit from '../i18n/Traduit'
import { useTraduction } from '../i18n/useTraduction'
import { expliquerSelection, tirerInventions } from '../ia'

// Textes de l'interface des conversations (les répliques sont dans src/data/personnages.js).
const TEXTES = {
  fr: {
    retour: 'Retour dans la salle',
    suisMoi: 'Suis-moi',
    directement: 'Directement',
    jouer: 'Jouer :',
    autre: 'Un autre souvenir',
    source: 'En savoir plus (source)',
    futur: 'Souvenir du futur',
    bilan: ({ jetons, nb, total }) =>
      `Tu as ${jetons} jeton${jetons > 1 ? 's' : ''} et tu as découvert ${nb} invention${nb > 1 ? 's' : ''} sur ${total}.`,
  },
  en: {
    retour: 'Back to the room',
    suisMoi: 'Follow me',
    directement: 'Go directly',
    jouer: 'Play:',
    autre: 'Another memory',
    source: 'Learn more (source)',
    futur: 'Memory from the future',
    bilan: ({ jetons, nb, total }) =>
      `You have ${jetons} token${jetons === 1 ? '' : 's'} and you have discovered ${nb} invention${nb === 1 ? '' : 's'} out of ${total}.`,
  },
}

/** Une invention choisie par l'IA (jamais vue en priorité), notée « vue » une fois montrée. */
function Anecdote() {
  const { decouvertes, enregistrer } = useProgression()
  const { t } = useTraduction(TEXTES)
  const contenus = useContenus()
  // Tirée une fois à l'ouverture (pas à chaque mise à jour de la progression).
  const [id, setId] = useState(() => tirerInventions(1, decouvertes)[0])
  const invention = getInvention(id)

  useEffect(() => {
    if (id) enregistrer(id, 'vu')
  }, [id, enregistrer])

  if (!invention) return null
  const symbole = CATEGORIES[invention.categorie]?.symbole
  const inv = contenus.invention(invention)

  return (
    <section className="pnj-anecdote" aria-live="polite">
      <p className="pnj-anecdote-entete">
        <span aria-hidden="true">{symbole}</span>{' '}
        <Traduit valeur={contenus.categorie(invention.categorie)} /> · {inv.annee}
        {invention.fiction && <strong className="pnj-fiction"> · {t('futur')}</strong>}
      </p>
      <Traduit as="h3" valeur={inv.nom} />
      <Traduit as="p" valeur={inv.resume} />
      {invention.source && (
        <p>
          <a href={invention.source} target="_blank" rel="noreferrer">
            {t('source')}
          </a>
        </p>
      )}
      <p className="pnj-ia">
        <span aria-hidden="true">🤖</span> {expliquerSelection()}
      </p>
      <button
        className="btn btn-secondary btn-small"
        onClick={() => setId(tirerInventions(1, decouvertes)[0])}
      >
        {t('autre')}
      </button>
    </section>
  )
}

function Bilan() {
  const { jetons, decouvertes } = useProgression()
  const { t } = useTraduction(TEXTES)
  const nb = INVENTIONS.filter((inv) => decouvertes[inv.id]).length
  return <p className="pnj-bilan">{t('bilan', { jetons, nb, total: INVENTIONS.length })}</p>
}

export default function PanneauPersonnage({ id, onFermer, onRetour, onJouer, onGuider }) {
  const dialogue = useRef(null)
  const focusAvant = useRef(null)
  const { t, langue } = useTraduction(TEXTES)
  const contenus = useContenus()
  const personnage = PERSONNAGES.find((p) => p.id === id)
  const texte = dialogueTraduit(id, langue)

  useEffect(() => {
    const d = dialogue.current
    if (id && !d.open) {
      focusAvant.current = document.activeElement
      d.showModal()
    } else if (!id && d.open) {
      d.close()
    }
  }, [id])

  function quandFerme() {
    onFermer()
    if (focusAvant.current?.isConnected) focusAvant.current.focus()
  }

  // Ferme puis relance la visite (le clic autorise à reverrouiller la souris).
  function retour() {
    dialogue.current?.close()
    onRetour?.()
  }

  // Ferme le dialogue puis ouvre (et rejoint) la machine.
  function jouer(machineId) {
    dialogue.current?.close()
    onJouer(machineId)
  }

  // Ferme le dialogue : le personnage emmène le visiteur (le clic autorise la souris).
  function guider(machineId) {
    dialogue.current?.close()
    onGuider(machineId)
  }

  return (
    <dialog
      ref={dialogue}
      className="panneau-machine"
      aria-labelledby="pnj-titre"
      onClose={quandFerme}
    >
      {personnage && texte && (
        <>
          <header className="panneau-entete">
            <div>
              <p className="panneau-mecanique" lang={texte.lang}>
                {texte.role}
              </p>
              <h2 id="pnj-titre" lang={contenus.lieu(personnage.nom).lang}>
                {contenus.lieu(personnage.nom).texte.split(',')[0]}
              </h2>
            </div>
            <button className="btn btn-secondary btn-small" onClick={retour}>
              <span aria-hidden="true">←</span> {t('retour')}
            </button>
          </header>

          {texte.repliques.map((r) => (
            <p key={r} className="pnj-replique" lang={texte.lang}>
              {texte.lang || langue === 'fr' ? `« ${r} »` : `“${r}”`}
            </p>
          ))}

          {(texte.actions ?? []).map((action) => {
            if (action === 'anecdote') return <Anecdote key={action} />
            if (action === 'bilan') return <Bilan key={action} />
            if (action === 'visite') {
              return (
                <ul key={action} className="pnj-visite">
                  {MACHINES.map((m) => (
                    <li key={m.id}>
                      <span>
                        <Traduit as="strong" valeur={contenus.machine(m).nom} />
                        <span className="pnj-mecanique">
                          {' · '}
                          <Traduit valeur={contenus.machine(m).mecanique} />
                        </span>
                      </span>
                      <span className="pnj-boutons">
                        <button className="btn btn-small" onClick={() => guider(m.id)}>
                          {t('suisMoi')}
                        </button>
                        <button className="btn btn-secondary btn-small" onClick={() => jouer(m.id)}>
                          {t('directement')}
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              )
            }
            const machine = MACHINES.find((m) => m.id === action)
            return (
              machine && (
                <button key={action} className="btn" onClick={() => jouer(machine.id)}>
                  {t('jouer')} <Traduit valeur={contenus.machine(machine).nom} />
                </button>
              )
            )
          })}
        </>
      )}
    </dialog>
  )
}
