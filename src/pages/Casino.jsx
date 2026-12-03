// Page principale : le musée est un casino en 3D, visité à la première personne.
// Le menu (à l'arrivée et sur Échap) fait « entrer » : la souris tourne alors le regard
// (verrouillage du pointeur), ZQSD déplace, un clic ou F sur la machine visée ouvre son jeu.
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import BarreCasino from '../components/BarreCasino'
import ErreurBoundary from '../components/ErreurBoundary'
import MenuPause from '../components/MenuPause'
import PanneauMachine from '../components/PanneauMachine'
import { MACHINES } from '../casino/machines/registre'
import { toucheHorsVisite } from '../casino/clavier'
import { useContenus } from '../i18n/contenus'
import Traduit from '../i18n/Traduit'
import { useTraduction } from '../i18n/useTraduction'
import { webglDisponible } from '../lib/webgl'

// La 3D (three.js) est téléchargée à part, pour un premier affichage rapide.
const Casino3D = lazy(() => import('../casino/Casino'))

export default function Casino() {
  const [webgl] = useState(webglDisponible)
  const [erreur3D, setErreur3D] = useState(false)
  const [focus, setFocus] = useState(null) // machine choisie (le visiteur s'y rend)
  const { t } = useTraduction()
  const { machine: traduire } = useContenus()
  const [ouvert, setOuvert] = useState(false) // panneau de jeu ouvert
  const [regardee, setRegardee] = useState(null) // machine visée et à portée
  const [menuOuvert, setMenuOuvert] = useState(true) // menu des touches (à l'arrivée, sur Échap)
  const [dejaEntre, setDejaEntre] = useState(false)
  const entrer = useRef(null) // fonction fournie par la scène pour reverrouiller la souris

  const machine = MACHINES.find((m) => m.id === focus) ?? null
  const machineRegardee = MACHINES.find((m) => m.id === regardee) ?? null

  function choisir(id) {
    setFocus(id)
    setOuvert(Boolean(id))
  }

  // Lien direct vers une machine : /?machine=<id> l'ouvre, puis le paramètre est retiré
  // (ex. « Jouer en famille » pendant la traversée → /?machine=navette).
  const [parametres, setParametres] = useSearchParams()
  const demandee = parametres.get('machine')
  const [traitee, setTraitee] = useState(null)
  if (demandee !== traitee) {
    setTraitee(demandee)
    if (MACHINES.some((m) => m.id === demandee)) choisir(demandee)
  }
  useEffect(() => {
    if (!demandee) return
    setParametres(
      (p) => {
        p.delete('machine')
        return p
      },
      { replace: true },
    )
  }, [demandee, setParametres])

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
  // Pas quand il ferme autre chose : tableau de bord de la traversée, annonce, champ…
  useEffect(() => {
    if (ouvert) return // Échap ferme alors le jeu
    function menu(e) {
      if (e.key !== 'Escape' || e.repeat || toucheHorsVisite(e)) return
      setMenuOuvert((actuel) => !actuel)
    }
    window.addEventListener('keydown', menu)
    return () => window.removeEventListener('keydown', menu)
  }, [ouvert])

  // F (ou Entrée hors d'un bouton) : jouer à la machine visée.
  useEffect(() => {
    if (!machineRegardee || ouvert || menuOuvert) return
    function interagir(e) {
      const surLaPage = e.target === document.body
      if (e.repeat || !(e.code === 'KeyF' || (e.key === 'Enter' && surLaPage))) return
      // Pas pendant qu'on écrit, ni dans le tableau de bord ou une annonce de la traversée.
      if (toucheHorsVisite(e)) return
      e.preventDefault()
      choisir(machineRegardee.id)
    }
    window.addEventListener('keydown', interagir)
    return () => window.removeEventListener('keydown', interagir)
  }, [machineRegardee, ouvert, menuOuvert])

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
          <p className="casino-chargement">{t('casino.sans3D')}</p>
        ) : (
          <ErreurBoundary onErreur={() => setErreur3D(true)}>
            <Suspense fallback={<p className="casino-chargement">{t('casino.ouverture')}</p>}>
              <Casino3D
                focus={focus}
                regardee={regardee}
                bloque={ouvert || menuOuvert}
                onRegardee={setRegardee}
                onJouer={choisir}
                onImmersion={quandImmersion}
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
              {machineRegardee && !ouvert && !menuOuvert && (
                <>
                  <Traduit valeur={traduire(machineRegardee).nom} />
                  <button className="btn btn-small" onClick={() => choisir(machineRegardee.id)}>
                    {t('casino.jouer')} <kbd>{t('casino.toucheClic')}</kbd> <kbd>F</kbd>
                  </button>
                </>
              )}
            </div>
            {!ouvert && !menuOuvert && (
              <p className="casino-entrer">
                <kbd>{t('touche.echap')}</kbd> {t('casino.menuTouches')}
              </p>
            )}
            {!ouvert && menuOuvert && (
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
    </div>
  )
}
