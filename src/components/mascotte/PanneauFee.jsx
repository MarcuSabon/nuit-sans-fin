// Discussion interactive avec Mémo, la fée mur-de-briques (façon Navi).
// <dialog> natif accessible : focus piégé, Échap pour fermer, réponses annoncées en aria-live.
// Propose des informations utiles pour avancer dans le jeu selon la progression du visiteur.
import { useEffect, useRef, useState } from 'react'
import { MACHINES } from '../../casino/machines/registre'
import { CATEGORIES, INVENTIONS, formaterAnnee, getInvention } from '../../data/inventions'
import { useMachinesJouees } from '../../hooks/useMachinesJouees'
import { useMascotte } from '../../hooks/useMascotte'
import { useProgression } from '../../hooks/useProgression'
import { expliquerSelection, tirerInventions } from '../../ia'
import ReglagesMascotte from './ReglagesMascotte'
import VisageMemo from './VisageMemo'

const SUJETS = [
  { id: 'conseil', libelle: 'Que faire maintenant ?' },
  { id: 'machines', libelle: 'Où trouver les machines ?' },
  { id: 'jetons', libelle: 'Comment gagner des jetons ?' },
  { id: 'indice', libelle: 'Donne-moi une piste de souvenir' },
  { id: 'bilan', libelle: 'Mon avancement' },
]

export default function PanneauFee({ ouvert, zone, onFermer, onRetour, onJouer, onGuider }) {
  const dialogue = useRef(null)
  const focusAvant = useRef(null)
  const { preferences } = useMascotte()
  const { jetons, decouvertes } = useProgression()
  const { jouees } = useMachinesJouees()

  const [sujet, setSujet] = useState('conseil')
  const [indiceId, setIndiceId] = useState(null)
  const [reglages, setReglages] = useState(false)

  useEffect(() => {
    const d = dialogue.current
    if (ouvert && !d.open) {
      focusAvant.current = document.activeElement
      d.showModal()
    } else if (!ouvert && d.open) {
      d.close()
    }
  }, [ouvert])

  function quandFerme() {
    setReglages(false)
    onFermer()
    if (focusAvant.current?.isConnected) focusAvant.current.focus()
  }

  function retour() {
    dialogue.current?.close()
    onRetour?.()
  }

  function jouer(machineId) {
    dialogue.current?.close()
    onJouer(machineId)
  }

  function guider(machineId) {
    dialogue.current?.close()
    onGuider(machineId)
  }

  function choisirSujet(id) {
    setSujet(id)
    if (id === 'indice') setIndiceId(tirerInventions(1, decouvertes)[0] ?? null)
  }

  const nbDecouvertes = INVENTIONS.filter((inv) => decouvertes[inv.id]).length
  const prochaineMachine =
    MACHINES.find((m) => !jouees.includes(m.id)) ??
    MACHINES.find((m) => m.id === 'jackpot') ??
    MACHINES[0]
  const inventionIndice = indiceId ? getInvention(indiceId) : null
  const categorieIndice = inventionIndice ? CATEGORIES[inventionIndice.categorie] : null

  const expression =
    sujet === 'bilan' && nbDecouvertes > 0
      ? 'encouragement'
      : sujet === 'indice' || sujet === 'jetons'
        ? 'reflexion'
        : 'accueil'

  return (
    <dialog
      ref={dialogue}
      className="panneau-machine panneau-fee"
      aria-labelledby="fee-titre"
      onClose={quandFerme}
    >
      {ouvert && (
        <>
          <header className="panneau-entete">
            <div className="fee-entete-identite">
              <VisageMemo expression={expression} />
              <div>
                <p className="panneau-mecanique">Fée mur-de-briques · Guide du Palais</p>
                <h2 id="fee-titre">Mémo</h2>
              </div>
            </div>
            <button className="btn btn-secondary btn-small" onClick={retour}>
              <span aria-hidden="true">←</span> Retour dans la salle
            </button>
          </header>

          <p className="pnj-replique">
            « {preferences.comparaison ? 'Hé, écoute ! Hé, écoute ! ' : 'Hé, écoute ! '}
            {zone
              ? `Tu te trouves dans ${zone}. Pose-moi une question pour avancer dans le musée !`
              : 'Je vole à tes côtés dans le Grand Palais. Pose-moi une question pour avancer !'}
            »
          </p>

          <nav className="fee-sujets" aria-label="Questions à poser à Mémo">
            {SUJETS.map(({ id, libelle }) => (
              <button
                key={id}
                className={`btn btn-small${sujet === id ? '' : ' btn-secondary'}`}
                aria-pressed={sujet === id}
                onClick={() => choisirSujet(id)}
              >
                {libelle}
              </button>
            ))}
          </nav>

          <section className="fee-reponse" aria-live="polite">
            {sujet === 'conseil' && (
              <>
                <h3>Prochaine étape conseillée</h3>
                {jetons === 0 ? (
                  <p>
                    Tu n’as plus de jeton ! Rejoins le <strong>Jackpot</strong> : la maison t’offre{' '}
                    <strong>3 jetons gratuits</strong> sans aucune limite, ou essaie la{' '}
                    <strong>Roue des thèmes</strong> qui est entièrement gratuite.
                  </p>
                ) : nbDecouvertes < INVENTIONS.length && prochaineMachine ? (
                  <p>
                    Pour faire ressurgir de nouveaux souvenirs (2006–2046), essaie{' '}
                    <strong>{prochaineMachine.nom}</strong> ({prochaineMachine.mecanique}). Tu as
                    actuellement <strong>{jetons}</strong> jeton{jetons > 1 ? 's' : ''} et{' '}
                    <strong>
                      {nbDecouvertes} / {INVENTIONS.length}
                    </strong>{' '}
                    inventions découvertes.
                  </p>
                ) : (
                  <p>
                    Bravo, tu as retrouvé tous les souvenirs du catalogue ! Tu peux rejouer aux
                    machines ou consulter le Mur des souvenirs.
                  </p>
                )}
                {prochaineMachine && (
                  <div className="row">
                    <button className="btn btn-small" onClick={() => jouer(prochaineMachine.id)}>
                      Jouer : {prochaineMachine.nom}
                    </button>
                    <button
                      className="btn btn-secondary btn-small"
                      onClick={() => guider(prochaineMachine.id)}
                    >
                      M’y guider dans la salle
                    </button>
                  </div>
                )}
              </>
            )}

            {sujet === 'machines' && (
              <>
                <h3>Les machines du Grand Palais</h3>
                <p>
                  Approche-toi d’une machine allumée (halo doré au sol) et appuie sur <kbd>F</kbd>{' '}
                  ou <kbd>Clic</kbd> pour jouer, ou choisis un raccourci ci-dessous :
                </p>
                <ul className="pnj-visite">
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
              </>
            )}

            {sujet === 'jetons' && (
              <>
                <h3>Jetons virtuels & probabilités</h3>
                <p>
                  Aucun argent réel ici : les jetons se gagnent uniquement en apprenant ! Au{' '}
                  <strong>Jackpot</strong>, à la <strong>Roulette du temps</strong> et aux{' '}
                  <strong>Cartes</strong>, tes bonnes réponses rapportent des jetons, et si ton
                  solde tombe à 0, un bouton gratuit t’en redonne <strong>3</strong>. La{' '}
                  <strong>Roue de la fortune</strong> est gratuite et rapporte aussi des jetons en
                  découvrant de nouveaux souvenirs.
                </p>
                <button className="btn btn-small" onClick={() => jouer('jackpot')}>
                  Ouvrir le Jackpot
                </button>
              </>
            )}

            {sujet === 'indice' && (
              <>
                <h3>Piste sur un souvenir à découvrir</h3>
                {inventionIndice ? (
                  <>
                    <p className="pnj-anecdote-entete">
                      <span aria-hidden="true">{categorieIndice?.symbole}</span>{' '}
                      {categorieIndice?.nom} · Époque :{' '}
                      <strong>
                        {formaterAnnee(inventionIndice.annee, inventionIndice.environ)}
                      </strong>
                      {inventionIndice.fiction && (
                        <strong className="pnj-fiction"> · Souvenir du futur — fiction</strong>
                      )}
                    </p>
                    <p>
                      <strong>{inventionIndice.nom}</strong> ({inventionIndice.lieu}) :{' '}
                      {inventionIndice.resume}
                    </p>
                    <p className="pnj-ia">
                      <span aria-hidden="true">✨</span> {expliquerSelection()}
                    </p>
                  </>
                ) : (
                  <p>Tous les souvenirs du catalogue sont déjà prêts à être revisités !</p>
                )}
                <button
                  className="btn btn-secondary btn-small"
                  onClick={() => setIndiceId(tirerInventions(1, decouvertes)[0] ?? null)}
                >
                  Une autre piste
                </button>
              </>
            )}

            {sujet === 'bilan' && (
              <>
                <h3>Ton avancement dans le musée</h3>
                <p className="pnj-bilan">
                  Tu possèdes <strong>{jetons}</strong> jeton{jetons > 1 ? 's' : ''}, tu as
                  découvert{' '}
                  <strong>
                    {nbDecouvertes} invention{nbDecouvertes > 1 ? 's' : ''} sur {INVENTIONS.length}
                  </strong>{' '}
                  et testé <strong>{jouees.length}</strong> machine{jouees.length > 1 ? 's' : ''}.
                </p>
                <p>
                  À tout moment dans la salle, appuie sur <kbd>M</kbd> pour m’appeler droit devant
                  toi, ou regarde-moi et appuie sur <kbd>F</kbd> pour discuter !
                </p>
              </>
            )}
          </section>

          <div className="fee-pied">
            <button
              className="btn btn-secondary btn-small"
              aria-expanded={reglages}
              onClick={() => setReglages((r) => !r)}
            >
              {reglages ? 'Masquer les réglages de Mémo' : 'Réglages de Mémo'}
            </button>
          </div>
          {reglages && <ReglagesMascotte fermer={() => setReglages(false)} />}
        </>
      )}
    </dialog>
  )
}
