import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import BarreCasino from '../components/BarreCasino'
import ErreurBoundary from '../components/ErreurBoundary'
import MenuPause from '../components/MenuPause'
import MiniCarte from '../components/MiniCarte'
import PanneauMachine from '../components/PanneauMachine'
import FournisseurMascotte from '../components/mascotte/ContexteMascotte.jsx'
import { useMascotte } from '../hooks/useMascotte.js'
import { MACHINES } from '../casino/machines/registre'
import { webglDisponible } from '../lib/webgl'

const Casino3D = lazy(() => import('../casino/Casino'))

export default function Casino() {
  return (
    <FournisseurMascotte>
      <VisiteCasino />
    </FournisseurMascotte>
  )
}

function VisiteCasino() {
  const { controleur } = useMascotte()
  const [webgl] = useState(webglDisponible)
  const [erreur3D, setErreur3D] = useState(false)
  const [selection, setSelection] = useState(null)
  const [regardee, setRegardee] = useState(null)
  const [menuOuvert, setMenuOuvert] = useState(true)
  const [dejaEntre, setDejaEntre] = useState(false)
  const entrer = useRef(null)
  const suivi = useRef(null)
  const [dernierChoix, setDernierChoix] = useState(null)
  const [zone, setZone] = useState('')
  const sans3D = !webgl || erreur3D
  const machine = MACHINES.find((m) => m.id === selection?.machineId) ?? null
  const machineRegardee = MACHINES.find((m) => m.id === regardee) ?? null
  const ouvert = Boolean(machine)
  const surface = ouvert ? 'jeu' : menuOuvert || sans3D ? 'accueil' : 'salle'

  const choisir = useCallback((id) => {
    if (!MACHINES.some((m) => m.id === id)) return false
    setDernierChoix(id)
    setSelection({ machineId: id, ouvertureId: crypto.randomUUID() })
    setMenuOuvert(true)
    return true
  }, [])

  // Le contexte est prêt avant les effets des jeux, y compris au chargement différé.
  useLayoutEffect(() => {
    controleur.publierContexte({
      surface,
      machineId: selection?.machineId ?? null,
      ouvertureId: selection?.ouvertureId ?? null,
    })
  }, [controleur, surface, selection])

  useEffect(
    () =>
      controleur.enregistrerAction('ouvrir-jackpot', () => {
        if (controleur.lire().contexte.surface === 'jeu') return false
        return choisir('jackpot')
      }),
    [controleur, choisir],
  )

  useEffect(() => {
    if (surface === 'accueil')
      controleur.signalerEvenement({ id: 'arrivee:visite', type: 'arrivee-casino' })
  }, [controleur, surface])

  function ouvrirMenu() {
    document.exitPointerLock?.()
    setMenuOuvert(true)
  }

  function entrerDansLaSalle() {
    if (sans3D) return
    setMenuOuvert(false)
    setDejaEntre(true)
    entrer.current?.()
  }

  useEffect(() => {
    if (ouvert || sans3D) return
    function menu(e) {
      if (e.key !== 'Escape' || e.repeat) return
      document.exitPointerLock?.()
      setMenuOuvert(true)
    }
    window.addEventListener('keydown', menu)
    return () => window.removeEventListener('keydown', menu)
  }, [ouvert, sans3D])

  useEffect(() => {
    if (!machineRegardee || ouvert || menuOuvert) return
    function interagir(e) {
      if (e.repeat || !(e.code === 'KeyF' || (e.key === 'Enter' && e.target === document.body)))
        return
      if (
        e.target.closest?.('button, a, input, textarea, select, [contenteditable], [data-mascotte]')
      )
        return
      e.preventDefault()
      choisir(machineRegardee.id)
    }
    window.addEventListener('keydown', interagir)
    return () => window.removeEventListener('keydown', interagir)
  }, [machineRegardee, ouvert, menuOuvert, choisir])

  function auHasard() {
    const disponibles = MACHINES.filter((m) => ['jackpot', 'roue'].includes(m.id))
    choisir(disponibles[Math.floor(Math.random() * disponibles.length)].id)
  }

  return (
    <div className="casino">
      <BarreCasino onAleatoire={auHasard} onMenu={ouvrirMenu} />
      <div className="casino-scene">
        {!sans3D && dejaEntre && (
          <ErreurBoundary onErreur={() => setErreur3D(true)}>
            <Suspense fallback={<p className="casino-chargement">Ouverture du casino…</p>}>
              <Casino3D
                focus={selection?.machineId ?? null}
                regardee={regardee}
                bloque={ouvert || menuOuvert}
                onRegardee={setRegardee}
                onJouer={choisir}
                onImmersion={(verrouillee) => setMenuOuvert(!verrouillee)}
                entrerRef={entrer}
                onZone={setZone}
                suiviRef={suivi}
              />
            </Suspense>
          </ErreurBoundary>
        )}
        {!sans3D && dejaEntre && !menuOuvert && !ouvert && (
          <>
            <span className="casino-viseur" aria-hidden="true" />
            <MiniCarte zone={zone} suiviRef={suivi} />
            <div className="casino-bulle" aria-live="polite">
              {machineRegardee && (
                <>
                  <span>{machineRegardee.nom}</span>
                  <button className="btn btn-small" onClick={() => choisir(machineRegardee.id)}>
                    Jouer <kbd>F</kbd>
                  </button>
                </>
              )}
            </div>
            <p className="casino-entrer">
              Clique pour activer la souris · <kbd>Échap</kbd> menu et aide
            </p>
          </>
        )}
        {!ouvert && (menuOuvert || sans3D) && (
          <MenuPause
            premiereFois={!dejaEntre}
            onEntrer={entrerDansLaSalle}
            onChoisir={choisir}
            sans3D={sans3D}
            retourMachineId={dernierChoix}
          />
        )}
      </div>
      <PanneauMachine
        machine={machine}
        ouvert={ouvert}
        onFermer={(reprendre) => {
          setSelection(null)
          setMenuOuvert(!(reprendre && dejaEntre && !sans3D))
        }}
        onRetour={() => {
          if (dejaEntre && !sans3D) entrerDansLaSalle()
        }}
      />
    </div>
  )
}
