// Page principale : le musée est un casino en 3D, visité à la première personne.
// Le menu (à l'arrivée et sur Échap) fait « entrer » : la souris tourne alors le regard
// (verrouillage du pointeur), ZQSD déplace, un clic ou F sur la machine visée ouvre son jeu.
// La 3D est l'interface du jeu (règle 2 d'AGENTS.md). La liste des machines n'est pas une vue
// 2D : c'est un raccourci du menu Échap (clavier, lecteur d'écran) et un écran de secours quand
// la 3D est en panne (pas de WebGL, fichier 3D qui ne se charge pas), avec « Réessayer ».
import { lazy, Suspense, useEffect, useEffectEvent, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import BarreCasino from '../components/BarreCasino'
import ErreurBoundary from '../components/ErreurBoundary'
import ListeMachines, { ID_LISTE_MACHINES } from '../components/ListeMachines'
import MenuPause from '../components/MenuPause'
import MiniCarte from '../components/MiniCarte'
import MiniNavette from '../traversee/MiniNavette'
import { finirArrivee } from '../traversee/arrivee/souvenir'
import PanneauMachine from '../components/PanneauMachine'
import PanneauPersonnage from '../components/PanneauPersonnage'
import { PERSONNAGES } from '../casino/plan'
import { MACHINES } from '../casino/machines/registre'
import { toucheHorsVisite } from '../casino/clavier'
import { useMachinesJouees } from '../hooks/useMachinesJouees'
import { useContenus } from '../i18n/contenus'
import Traduit from '../i18n/Traduit'
import { useTraduction } from '../i18n/useTraduction'
import { webglDisponible } from '../lib/webgl'

// La 3D (three.js) est téléchargée à part, pour un premier affichage rapide.
// Un nouveau lazy() à chaque essai : React garde en mémoire un chargement raté.
const charger3D = () => lazy(() => import('../casino/Casino'))
// L'arrivée en navette (3D) n'est téléchargée que si on la voit.
const Arrivee = lazy(() => import('../traversee/arrivee/Arrivee'))

const mouvementReduit = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
// L'arrivée en 3D se joue seulement avec WebGL et sans mouvement réduit ; sinon on passe
// directement au tableau à palettes (version fondu), puis au casino.
const arrivee3DPossible = () => webglDisponible() && !mouvementReduit()

export default function Casino() {
  const [webgl] = useState(webglDisponible)
  // L'arrivée en navette n'est plus imposée : le menu de bienvenue la propose à côté de
  // « Entrer dans le casino ». Lien direct pour le jury Eurotunnel : /?arrivee.
  const [parametres, setParametres] = useSearchParams()
  const arriveeDemandee = parametres.has('arrivee')
  const [arrivee, setArrivee] = useState(() => arriveeDemandee && arrivee3DPossible())
  const [arriveeFaite, setArriveeFaite] = useState(arriveeDemandee)
  useEffect(() => {
    if (!arriveeDemandee) return
    if (!arrivee3DPossible()) finirArrivee({ sans3D: true })
    setParametres(
      (p) => {
        p.delete('arrivee')
        return p
      },
      { replace: true },
    )
  }, [arriveeDemandee, setParametres])
  // Fin de l'arrivée : le menu s'ouvre (« Entrer dans le casino » ou « Reprendre »), car
  // c'est un clic qui verrouille la souris pour regarder.
  function finDeLArrivee() {
    setArrivee(false)
    setMenuOuvert(true)
    finirArrivee()
  }
  function revoirArrivee() {
    setMenuOuvert(false)
    setArriveeFaite(true)
    if (arrivee3DPossible()) setArrivee(true)
    else finirArrivee({ sans3D: true })
  }
  const [erreur3D, setErreur3D] = useState(false)
  const [Casino3D, setCasino3D] = useState(charger3D)
  const [focus, setFocus] = useState(null) // machine choisie (le visiteur s'y rend)
  const { t } = useTraduction()
  const { machine: traduire } = useContenus()
  const [ouvert, setOuvert] = useState(false) // panneau de jeu ouvert
  const [regardee, setRegardee] = useState(null) // machine visée et à portée
  const [menuOuvert, setMenuOuvert] = useState(true) // menu des touches (à l'arrivée, sur Échap)
  const [dejaEntre, setDejaEntre] = useState(false)
  const entrer = useRef(null) // fonction fournie par la scène pour reverrouiller la souris
  const [focusListe, setFocusListe] = useState(0) // augmente à chaque lien d'évitement suivi
  const [versListe, setVersListe] = useState(false) // menu ouvert par le lien d'évitement
  const boutonJouer = useRef(null)
  const focusDevantMachine = useRef(false) // après un choix dans la liste du menu
  const { marquerJouee } = useMachinesJouees()
  const suivi = useRef(null) // fonction de la mini-carte, appelée quand le visiteur bouge
  const [zone, setZone] = useState('') // lieu actuel (nom de la zone du plan)
  const [pnjVise, setPnjVise] = useState(null) // personnage visé et à portée
  const [pnjOuvert, setPnjOuvert] = useState(null) // personnage à qui l'on parle
  const [guide, setGuide] = useState(null) // machine vers laquelle l'hôtesse emmène le visiteur
  const [annonce, setAnnonce] = useState('') // message du guidage (lu par les lecteurs d'écran)

  const machine = MACHINES.find((m) => m.id === focus) ?? null
  const machineRegardee = MACHINES.find((m) => m.id === regardee) ?? null
  const sans3D = !webgl || erreur3D

  // Le menu se referme : la prochaine ouverture (Échap) remet le focus sur « Reprendre ».
  if (!menuOuvert && versListe) setVersListe(false)
  const personnageVise = PERSONNAGES.find((p) => p.id === pnjVise) ?? null
  const dialogueOuvert = ouvert || Boolean(pnjOuvert) // un jeu ou une conversation

  function choisir(id) {
    setFocus(id)
    setOuvert(Boolean(id))
    if (id) marquerJouee(id)
  }

  // Choix dans la liste du menu : la scène place le visiteur face à la machine (Visiteur.jsx,
  // instantané : aucune animation), puis le jeu s'ouvre. En le fermant, on est devant elle.
  function choisirDansLeMenu(id) {
    setMenuOuvert(false)
    setDejaEntre(true)
    focusDevantMachine.current = true
    choisir(id)
  }

  // Jeu fermé après un choix dans le menu : le bouton qui l'ouvrait a disparu avec le menu,
  // le focus va donc sur « Jouer » de la machine qu'on a devant soi.
  useEffect(() => {
    if (ouvert || !focusDevantMachine.current) return
    focusDevantMachine.current = false
    boutonJouer.current?.focus()
  }, [ouvert])

  // Lien d'évitement « Aller à la liste des machines » (Layout.jsx) : #machines-du-musee.
  // Avec la 3D, il ouvre le menu Échap sur la liste ; 3D en panne, la liste de secours est là.
  // On repère chaque suivi du lien par la clé de navigation (le fragment peut rester le même).
  const { hash, key } = useLocation()
  const [navigationTraitee, setNavigationTraitee] = useState(null)
  const versLaListe = hash === `#${ID_LISTE_MACHINES}`
  if (versLaListe && key !== navigationTraitee) {
    setNavigationTraitee(key)
    setFocusListe((n) => n + 1)
    if (!sans3D) {
      setMenuOuvert(true)
      setVersListe(true)
    }
  }
  // Le fragment est retiré de l'adresse affichée (un rechargement ne rouvre pas la liste).
  useEffect(() => {
    if (versLaListe) {
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search,
      )
    }
  }, [versLaListe, key])

  // Lien direct vers une machine : /?machine=<id> l'ouvre, puis le paramètre est retiré
  // (ex. « Jouer en famille » pendant la traversée → /?machine=navette).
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
  const nomMachine = (id) => {
    const m = MACHINES.find((x) => x.id === id)
    return m ? traduire(m).nom.texte : ''
  }

  // L'hôtesse emmène le visiteur : il suit la ligne dorée (appelé pendant un clic).
  function guider(id) {
    setGuide(id)
    setAnnonce(t('guide.depart', { nom: nomMachine(id) }))
    entrerDansLaSalle()
  }

  function arriveeGuide(id) {
    setGuide(null)
    setAnnonce(t('guide.arrivee', { nom: nomMachine(id) }))
  }

  // Le message d'arrivée s'efface tout seul après quelques secondes.
  useEffect(() => {
    if (!annonce || guide) return
    const minuteur = setTimeout(() => setAnnonce(''), 6000)
    return () => clearTimeout(minuteur)
  }, [annonce, guide])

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
    if (dialogueOuvert) return // Échap ferme alors le jeu ou la conversation
    function menu(e) {
      if (e.key !== 'Escape' || e.repeat || toucheHorsVisite(e)) return
      setMenuOuvert((actuel) => !actuel)
    }
    window.addEventListener('keydown', menu)
    return () => window.removeEventListener('keydown', menu)
  }, [dialogueOuvert])

  // F (ou Entrée hors d'un bouton) : jouer à la machine visée, ou parler au personnage visé.
  const interagirAvecLaCible = useEffectEvent(() => {
    if (machineRegardee) choisir(machineRegardee.id)
    else setPnjOuvert(personnageVise.id)
  })
  useEffect(() => {
    if ((!machineRegardee && !personnageVise) || dialogueOuvert || menuOuvert) return
    function interagir(e) {
      const surLaPage = e.target === document.body
      if (e.repeat || !(e.code === 'KeyF' || (e.key === 'Enter' && surLaPage))) return
      // Pas pendant qu'on écrit, ni dans le tableau de bord ou une annonce de la traversée.
      if (toucheHorsVisite(e)) return
      e.preventDefault()
      interagirAvecLaCible()
    }
    window.addEventListener('keydown', interagir)
    return () => window.removeEventListener('keydown', interagir)
  }, [machineRegardee, personnageVise, dialogueOuvert, menuOuvert])

  // Bonus casino : « Faites vos jeux » envoie vers une machine au hasard.
  function auHasard() {
    choisir(MACHINES[Math.floor(Math.random() * MACHINES.length)].id)
  }

  // « Réessayer la 3D » : nouveau chargement de la scène. Chrome garde en mémoire un import
  // raté et ne le retélécharge pas : si c'est ce qui bloque et que le réseau est revenu,
  // on recharge la page (la progression est gardée dans le navigateur).
  const essai3D = useRef(0)
  function reessayer3D() {
    essai3D.current += 1
    setCasino3D(charger3D)
    setErreur3D(false)
  }
  function quandErreur3D(erreur) {
    const importRate = /dynamically imported module|Importing a module script failed/i.test(
      erreur?.message ?? '',
    )
    if (essai3D.current > 0 && importRate && navigator.onLine) window.location.reload()
    else setErreur3D(true)
  }

  return (
    <div className="casino">
      <BarreCasino onAleatoire={auHasard} />

      <div className={`casino-scene${sans3D ? ' casino-scene-sans3d' : ''}`}>
        {sans3D ? (
          <div className="casino-sans3d">
            <div className="casino-sans3d-cause">
              <p>{webgl ? t('casino.echec3D') : t('casino.sansWebgl')}</p>
              {webgl && (
                <button className="btn btn-secondary btn-small" onClick={reessayer3D}>
                  <span aria-hidden="true">↻</span> {t('casino.reessayer3D')}
                </button>
              )}
            </div>
            <ListeMachines onChoisir={choisir} focusDemande={focusListe} />
          </div>
        ) : (
          <ErreurBoundary onErreur={quandErreur3D}>
            <Suspense fallback={<p className="casino-chargement">{t('casino.ouverture')}</p>}>
              {arrivee ? (
                // Une seule scène 3D à la fois : le casino s'ouvre à la fin de l'arrivée.
                <p className="casino-chargement">{t('casino.ouverture')}</p>
              ) : (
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
                  guide={guide}
                  onArriveeGuide={arriveeGuide}
                />
              )}
            </Suspense>
          </ErreurBoundary>
        )}

        {!sans3D && (
          <>
            <span className="casino-viseur" aria-hidden="true" />
            <p className="casino-annonce" aria-live="polite">
              {annonce}
            </p>
            {/* Coin haut droit : la mini-carte et, pendant une traversée, la mini-navette. */}
            <div className="casino-coin">
              <MiniCarte zone={zone} suiviRef={suivi} />
              <MiniNavette />
            </div>
            {/* Annoncée aux lecteurs d'écran : la 3D elle-même est aria-hidden. */}
            <div className="casino-bulle" aria-live="polite">
              {!dialogueOuvert && !menuOuvert && machineRegardee && (
                <>
                  <Traduit valeur={traduire(machineRegardee).nom} />
                  <button
                    ref={boutonJouer}
                    className="btn btn-small"
                    onClick={() => choisir(machineRegardee.id)}
                  >
                    {t('casino.jouer')} <kbd>{t('casino.toucheClic')}</kbd> <kbd>F</kbd>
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
                <kbd>{t('touche.echap')}</kbd> {t('casino.menuTouches')}
              </p>
            )}
            {!dialogueOuvert && menuOuvert && (
              <MenuPause
                premiereFois={!dejaEntre}
                onEntrer={entrerDansLaSalle}
                onChoisir={choisirDansLeMenu}
                versListe={versListe}
                focusListe={focusListe}
                onRevoirArrivee={revoirArrivee}
                onArriver={!dejaEntre && !arriveeFaite ? revoirArrivee : undefined}
              />
            )}
          </>
        )}
      </div>

      {arrivee && (
        // Hors ligne sans le code de l'arrivée : on passe directement au casino.
        <ErreurBoundary repli={null} onErreur={finDeLArrivee}>
          <Suspense fallback={null}>
            <Arrivee onFin={finDeLArrivee} />
          </Suspense>
        </ErreurBoundary>
      )}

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
        onGuider={guider}
      />
    </div>
  )
}
