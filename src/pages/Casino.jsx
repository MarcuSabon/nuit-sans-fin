// Page principale : le musée est un casino en 3D, visité à la première personne.
// On clique sur la scène pour « entrer » : la souris tourne alors le regard (verrouillage du
// pointeur), ZQSD déplace, un clic ou E sur la machine visée ouvre son jeu.
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import BarreCasino from '../components/BarreCasino'
import ErreurBoundary from '../components/ErreurBoundary'
import PanneauMachine from '../components/PanneauMachine'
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
  const [immerge, setImmerge] = useState(false) // souris verrouillée sur la scène
  const entrer = useRef(null) // fonction fournie par la scène pour reverrouiller la souris

  const machine = MACHINES.find((m) => m.id === focus) ?? null
  const machineRegardee = MACHINES.find((m) => m.id === regardee) ?? null

  function choisir(id) {
    setFocus(id)
    setOuvert(Boolean(id))
  }

  // E (ou Entrée hors d'un bouton) : jouer à la machine visée.
  useEffect(() => {
    if (!machineRegardee || ouvert) return
    function interagir(e) {
      const surLaPage = e.target === document.body
      if (e.repeat || !(e.code === 'KeyE' || (e.key === 'Enter' && surLaPage))) return
      if (!surLaPage && e.target.closest('input, textarea, select, [contenteditable]')) return
      e.preventDefault()
      choisir(machineRegardee.id)
    }
    window.addEventListener('keydown', interagir)
    return () => window.removeEventListener('keydown', interagir)
  }, [machineRegardee, ouvert])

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
                bloque={ouvert}
                onRegardee={setRegardee}
                onJouer={choisir}
                onImmersion={setImmerge}
                entrerRef={entrer}
              />
            </Suspense>
          </ErreurBoundary>
        )}

        {!sans3D && (
          <>
            <span className="casino-viseur" aria-hidden="true" />
            {/* Annoncée aux lecteurs d'écran : la 3D elle-même est aria-hidden. */}
            <div className="casino-bulle" aria-live="polite">
              {machineRegardee && !ouvert && (
                <>
                  <span>{machineRegardee.nom}</span>
                  <button className="btn btn-small" onClick={() => choisir(machineRegardee.id)}>
                    Jouer <kbd>clic</kbd> <kbd>E</kbd>
                  </button>
                </>
              )}
            </div>
            {!immerge && !ouvert && (
              <p className="casino-entrer">
                <strong>Clique sur la salle pour entrer</strong>
                <span>
                  <kbd>Z</kbd>
                  <kbd>Q</kbd>
                  <kbd>S</kbd>
                  <kbd>D</kbd> se déplacer · souris : regarder · <kbd>Maj</kbd> courir ·{' '}
                  <kbd>Espace</kbd> sauter · <kbd>Échap</kbd> libérer la souris
                </span>
              </p>
            )}
          </>
        )}
      </div>

      <PanneauMachine
        machine={machine}
        ouvert={ouvert}
        onFermer={() => choisir(null)}
        onRetour={() => entrer.current?.()}
      />
    </div>
  )
}
