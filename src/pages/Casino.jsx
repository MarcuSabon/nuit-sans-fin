// Page principale : le musée est un casino en 3D, visité à la première personne.
// Le menu (à l'arrivée et sur Échap) fait « entrer » : la souris tourne alors le regard
// (verrouillage du pointeur), ZQSD déplace, un clic ou F sur la machine visée ouvre son jeu.
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import BarreCasino from '../components/BarreCasino'
import ErreurBoundary from '../components/ErreurBoundary'
import MenuPause from '../components/MenuPause'
import MiniCarte from '../components/MiniCarte'
import PanneauMachine from '../components/PanneauMachine'
import PanneauPersonnage from '../components/PanneauPersonnage'
import { PERSONNAGES } from '../casino/plan'
import { MACHINES } from '../casino/machines/registre'
import { webglDisponible } from '../lib/webgl'

// La 3D (three.js) est téléchargée à part, pour un premier affichage rapide.
const Casino3D = lazy(() => import('../casino/Casino'))

export default function Casino() {
  const [webgl] = useState(webglDisponible)
  const [erreur3D, setErreur3D] = useState(false)
  const [focus, setFocus] = useState(null) // machine choisie (le visiteur s'y rend)
  const [ouvert, setOuvert] = useState(false) // panneau de jeu ouvert
  const [regardee, setRegardee] = useState(null) // machine visée et à portée
  const [menuOuvert, setMenuOuvert] = useState(true) // menu des touches (à l'arrivée, sur Échap)
  const [dejaEntre, setDejaEntre] = useState(false)
  const entrer = useRef(null) // fonction fournie par la scène pour reverrouiller la souris
  const suivi = useRef(null) // fonction de la mini-carte, appelée quand le visiteur bouge
  const [zone, setZone] = useState('') // lieu actuel (nom de la zone du plan)
  const [pnjVise, setPnjVise] = useState(null) // personnage visé et à portée
  const [pnjOuvert, setPnjOuvert] = useState(null) // personnage à qui l'on parle

  const machine = MACHINES.find((m) => m.id === focus) ?? null
  const machineRegardee = MACHINES.find((m) => m.id === regardee) ?? null
  const personnageVise = PERSONNAGES.find((p) => p.id === pnjVise) ?? null
  const dialogueOuvert = ouvert || Boolean(pnjOuvert) // un jeu ou une conversation

  function choisir(id) {
    setFocus(id)
    setOuvert(Boolean(id))
  }

  function entrerDansLaSalle() {
    setMenuOuvert(false)
    setDejaEntre(true)
    entrer.current?.() // verrouille la souris (autorisé : on est dans un clic)
  }

  // Souris libérée (Échap) hors d'un jeu : le menu s'ouvre. Reverrouillée : il se ferme.
  function quandImmersion(verrouillee) {
    setMenuOuvert(!verrouillee)
  }

  // Échap sans souris verrouillée (sinon c'est le navigateur qui la gère) : ouvre ou ferme le menu.
  useEffect(() => {
    if (dialogueOuvert) return // Échap ferme alors le jeu ou la conversation
    function menu(e) {
      if (e.key !== 'Escape' || e.repeat) return
      setMenuOuvert((actuel) => !actuel)
    }
    window.addEventListener('keydown', menu)
    return () => window.removeEventListener('keydown', menu)
  }, [dialogueOuvert])

  // F (ou Entrée hors d'un bouton) : jouer à la machine visée, ou parler au personnage visé.
  useEffect(() => {
    if ((!machineRegardee && !personnageVise) || dialogueOuvert || menuOuvert) return
    function interagir(e) {
      const surLaPage = e.target === document.body
      if (e.repeat || !(e.code === 'KeyF' || (e.key === 'Enter' && surLaPage))) return
      if (!surLaPage && e.target.closest('input, textarea, select, [contenteditable]')) return
      e.preventDefault()
      if (machineRegardee) choisir(machineRegardee.id)
      else setPnjOuvert(personnageVise.id)
    }
    window.addEventListener('keydown', interagir)
    return () => window.removeEventListener('keydown', interagir)
  }, [machineRegardee, personnageVise, dialogueOuvert, menuOuvert])

  // Bonus casino : « Faites vos jeux » envoie vers une machine au hasard.
  function auHasard() {
    choisir(MACHINES[Math.floor(Math.random() * MACHINES.length)].id)
  }

  const sans3D = !webgl || erreur3D

  return (
    <div className="casino">
      <BarreCasino onAleatoire={auHasard} />

      <div className="casino-scene">
        {sans3D ? (
          <p className="casino-chargement">
            Ce navigateur n'arrive pas à afficher la 3D. Essaie avec un navigateur récent (Firefox,
            Chrome, Edge, Safari).
          </p>
        ) : (
          <ErreurBoundary onErreur={() => setErreur3D(true)}>
            <Suspense fallback={<p className="casino-chargement">Ouverture du casino…</p>}>
              <Casino3D
                focus={focus}
                regardee={regardee}
                bloque={dialogueOuvert || menuOuvert}
                onRegardee={setRegardee}
                onJouer={choisir}
                onImmersion={quandImmersion}
                entrerRef={entrer}
                onZone={setZone}
                suiviRef={suivi}
                onPersonnage={setPnjVise}
                onParler={setPnjOuvert}
              />
            </Suspense>
          </ErreurBoundary>
        )}

        {!sans3D && (
          <>
            <span className="casino-viseur" aria-hidden="true" />
            <MiniCarte zone={zone} suiviRef={suivi} />
            {/* Annoncée aux lecteurs d'écran : la 3D elle-même est aria-hidden. */}
            <div className="casino-bulle" aria-live="polite">
              {!dialogueOuvert && !menuOuvert && machineRegardee && (
                <>
                  <span>{machineRegardee.nom}</span>
                  <button className="btn btn-small" onClick={() => choisir(machineRegardee.id)}>
                    Jouer <kbd>clic</kbd> <kbd>F</kbd>
                  </button>
                </>
              )}
              {!dialogueOuvert && !menuOuvert && !machineRegardee && personnageVise && (
                <>
                  <span>{personnageVise.nom}</span>
                  <button className="btn btn-small" onClick={() => setPnjOuvert(personnageVise.id)}>
                    Parler <kbd>clic</kbd> <kbd>F</kbd>
                  </button>
                </>
              )}
            </div>
            {!dialogueOuvert && !menuOuvert && (
              <p className="casino-entrer">
                <kbd>Échap</kbd> menu et touches
              </p>
            )}
            {!dialogueOuvert && menuOuvert && (
              <MenuPause premiereFois={!dejaEntre} onEntrer={entrerDansLaSalle} />
            )}
          </>
        )}
      </div>

      <PanneauMachine
        machine={machine}
        ouvert={ouvert}
        onFermer={() => choisir(null)}
        onRetour={entrerDansLaSalle}
      />
      <PanneauPersonnage
        id={pnjOuvert}
        onFermer={() => setPnjOuvert(null)}
        onRetour={entrerDansLaSalle}
        onJouer={choisir}
      />
    </div>
  )
}
