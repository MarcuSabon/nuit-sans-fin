// Page principale : le musée est un casino. Vue 3D (si possible) ou vue 2D, au choix du visiteur.
// La liste des machines est toujours présente : c'est elle qui rend le casino accessible.
import { lazy, Suspense, useEffect, useState } from 'react'
import BarreCasino from '../components/BarreCasino'
import ErreurBoundary from '../components/ErreurBoundary'
import ListeMachines from '../components/ListeMachines'
import PanneauMachine from '../components/PanneauMachine'
import { MACHINES } from '../casino/machines/registre'
import { useModeAffichage } from '../hooks/useModeAffichage'
import { usePrefereMoinsDeMouvement } from '../hooks/usePrefereMoinsDeMouvement'

// La 3D (three.js) n'est téléchargée que si on l'affiche.
const Casino3D = lazy(() => import('../casino/Casino'))

export default function Casino() {
  const { mode, basculer, forcer2D, webgl } = useModeAffichage()
  const mouvementReduit = usePrefereMoinsDeMouvement()
  const [focus, setFocus] = useState(null) // machine choisie (l'avatar s'y rend)
  const [ouvert, setOuvert] = useState(false) // panneau de jeu ouvert
  const [proche, setProche] = useState(null) // machine à portée de l'avatar (vue 3D)

  const machine = MACHINES.find((m) => m.id === focus) ?? null
  const machineProche = mode === '3d' ? (MACHINES.find((m) => m.id === proche) ?? null) : null

  function choisir(id) {
    setFocus(id)
    setOuvert(Boolean(id))
  }

  // E (ou Entrée hors d'un bouton) : jouer à la machine à portée de l'avatar.
  useEffect(() => {
    if (!machineProche || ouvert) return
    function interagir(e) {
      const surLaPage = e.target === document.body
      if (e.repeat || !(e.code === 'KeyE' || (e.key === 'Enter' && surLaPage))) return
      if (!surLaPage && e.target.closest('input, textarea, select, [contenteditable]')) return
      e.preventDefault()
      setFocus(machineProche.id)
      setOuvert(true)
    }
    window.addEventListener('keydown', interagir)
    return () => window.removeEventListener('keydown', interagir)
  }, [machineProche, ouvert])

  // Bonus casino : « Faites vos jeux » envoie vers une machine au hasard.
  function auHasard() {
    choisir(MACHINES[Math.floor(Math.random() * MACHINES.length)].id)
  }

  return (
    <div className={`casino casino-${mode}`}>
      <BarreCasino mode={mode} webgl={webgl} onBasculer={basculer} onAleatoire={auHasard} />

      <div className="casino-scene">
        {mode === '3d' && (
          <ErreurBoundary onErreur={forcer2D}>
            <Suspense fallback={<p className="casino-chargement">Ouverture du casino…</p>}>
              <Casino3D
                focus={focus}
                onSelection={choisir}
                mouvementReduit={mouvementReduit}
                bloque={ouvert}
                onProche={setProche}
              />
            </Suspense>
          </ErreurBoundary>
        )}
        {mode === '3d' && (
          <>
            {/* Annoncée aux lecteurs d'écran : la 3D elle-même est aria-hidden. */}
            <div className="casino-bulle" aria-live="polite">
              {machineProche && (
                <>
                  <span>{machineProche.nom}</span>
                  <button className="btn btn-small" onClick={() => choisir(machineProche.id)}>
                    Jouer <kbd>E</kbd>
                  </button>
                </>
              )}
            </div>
            <p className="casino-aide">
              <kbd>Z</kbd>
              <kbd>Q</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd> ou flèches : se déplacer · <kbd>Maj</kbd> : courir
            </p>
          </>
        )}
        {mode === '2d' && (
          <p className="casino-intro">
            Chaque machine est une salle du musée des inventions : joue pour découvrir, apprends
            pour gagner des jetons. Aucun argent réel.
          </p>
        )}
        <ListeMachines
          machines={MACHINES}
          focus={focus}
          onChoisir={choisir}
          variante={mode === '3d' ? 'laterale' : 'grille'}
        />
      </div>

      <PanneauMachine machine={machine} ouvert={ouvert} onFermer={() => choisir(null)} />
    </div>
  )
}
