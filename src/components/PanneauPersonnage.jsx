// Dialogue avec un personnage du casino : <dialog> natif (focus piégé, Échap pour fermer).
// Ses répliques viennent de src/data/personnages.js ; ses actions peuvent ouvrir une machine,
// emmener à une machine, ou servir une invention choisie par l'IA selon la progression.
import { useEffect, useRef, useState } from 'react'
import { MACHINES } from '../casino/machines/registre'
import { PERSONNAGES } from '../casino/plan'
import { DIALOGUES } from '../data/personnages'
import { CATEGORIES, INVENTIONS, formaterAnnee, getInvention } from '../data/inventions'
import { useProgression } from '../hooks/useProgression'
import { expliquerSelection, tirerInventions } from '../ia'

/** Une invention choisie par l'IA (jamais vue en priorité), notée « vue » une fois montrée. */
function Anecdote() {
  const { decouvertes, enregistrer } = useProgression()
  // Tirée une fois à l'ouverture (pas à chaque mise à jour de la progression).
  const [id, setId] = useState(() => tirerInventions(1, decouvertes)[0])
  const invention = getInvention(id)

  useEffect(() => {
    if (id) enregistrer(id, 'vu')
  }, [id, enregistrer])

  if (!invention) return null
  const categorie = CATEGORIES[invention.categorie]

  return (
    <section className="pnj-anecdote" aria-live="polite">
      <p className="pnj-anecdote-entete">
        <span aria-hidden="true">{categorie?.symbole}</span> {categorie?.nom} ·{' '}
        {formaterAnnee(invention.annee, invention.environ)}
        {invention.fiction && (
          <strong className="pnj-fiction"> · Souvenir du futur — fiction</strong>
        )}
      </p>
      <h3>{invention.nom}</h3>
      <p>{invention.resume}</p>
      {invention.source && (
        <p>
          <a href={invention.source} target="_blank" rel="noreferrer">
            En savoir plus (source)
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
        Un autre souvenir
      </button>
    </section>
  )
}

function Bilan() {
  const { jetons, decouvertes } = useProgression()
  const nb = INVENTIONS.filter((inv) => decouvertes[inv.id]).length
  return (
    <p className="pnj-bilan">
      Tu as <strong>{jetons}</strong> jeton{jetons > 1 ? 's' : ''} et tu as découvert{' '}
      <strong>
        {nb} invention{nb > 1 ? 's' : ''} sur {INVENTIONS.length}
      </strong>
      .
    </p>
  )
}

export default function PanneauPersonnage({ id, onFermer, onRetour, onJouer, onGuider }) {
  const dialogue = useRef(null)
  const focusAvant = useRef(null)
  const personnage = PERSONNAGES.find((p) => p.id === id)
  const texte = DIALOGUES[id]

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
              <p className="panneau-mecanique">{texte.role}</p>
              <h2 id="pnj-titre">{personnage.nom.split(',')[0]}</h2>
            </div>
            <button className="btn btn-secondary btn-small" onClick={retour}>
              <span aria-hidden="true">←</span> Retour dans la salle
            </button>
          </header>

          {texte.repliques.map((r) => (
            <p key={r} className="pnj-replique">
              « {r} »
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
                        <strong>{m.nom}</strong>
                        <span className="pnj-mecanique"> · {m.mecanique}</span>
                      </span>
                      <span className="pnj-boutons">
                        <button className="btn btn-small" onClick={() => guider(m.id)}>
                          Suis-moi
                        </button>
                        <button className="btn btn-secondary btn-small" onClick={() => jouer(m.id)}>
                          Directement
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
                  Jouer : {machine.nom}
                </button>
              )
            )
          })}
        </>
      )}
    </dialog>
  )
}
