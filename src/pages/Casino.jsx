// Page principale : le musée est un casino en 3D, visité à la première personne.
// Le menu (à l'arrivée et sur Échap) fait « entrer » : la souris tourne alors le regard
// (verrouillage du pointeur), ZQSD déplace, un clic ou F sur la machine visée ouvre son jeu.
// La 3D est l'interface du jeu (règle 2 d'AGENTS.md). La liste des machines n'est qu'un écran
// de secours quand la 3D est en panne (pas de WebGL, fichier 3D qui ne se charge pas), avec
// « Réessayer ». Pour aller à une machine sans viser : Claire, l'hôtesse (« Suis-moi »), ou Mémo.
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { useSearchParams } from 'react-router'
import CompteurJetons from '../components/CompteurJetons'
import { reglerAmbiance } from '../lib/ambianceSonore'
import FournisseurMascotte from '../components/mascotte/ContexteMascotte.jsx'
import Mascotte from '../components/mascotte/Mascotte.jsx'
import PanneauFee from '../components/mascotte/PanneauFee.jsx'
import { useMascotte } from '../hooks/useMascotte.js'
import ErreurBoundary from '../components/ErreurBoundary'
import ListeMachines from '../components/ListeMachines'
import MenuPause from '../components/MenuPause'
import MiniCarte from '../components/MiniCarte'
import MiniNavette from '../traversee/MiniNavette'
import { finirArrivee, revenirAuQuai } from '../traversee/arrivee/souvenir'
import PanneauMachine from '../components/PanneauMachine'
import PanneauPersonnage from '../components/PanneauPersonnage'
import { PERSONNAGES, PORTE_MUSEE } from '../casino/plan'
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
// « ?quai=1 » dans l'adresse : l'arrivée se joue même en mouvement réduit (lien à partager).
const quaiDemande = () => new URLSearchParams(window.location.search).get('quai') === '1'
// L'arrivée en 3D se joue avec WebGL, sauf en mouvement réduit (à moins de la demander) ;
// sinon on passe directement au tableau à palettes (version fondu), puis au casino.
const arrivee3DPossible = () => webglDisponible() && (!mouvementReduit() || quaiDemande())
// Arrivée sautée seulement à cause du mouvement réduit : le hall propose de la jouer quand même.
const quaiSaute = () => webglDisponible() && !arrivee3DPossible()

export default function Casino() {
  return (
    <FournisseurMascotte>
      <VisiteCasino />
    </FournisseurMascotte>
  )
}

function VisiteCasino() {
  const { controleur, preferences: preferencesMascotte } = useMascotte()
  const [ouvertureId, setOuvertureId] = useState(null)
  const [derniereMachine, setDerniereMachine] = useState(null)
  const pauseDemandee = useRef(true)
  const dernierDeverrouillage = useRef(0)
  const [webgl] = useState(webglDisponible)
  // La visite commence toujours sur le quai de Coquelles : on marche jusqu'à la navette, on
  // traverse le wagon-musée, puis on entre dans le casino. Sans 3D (pas de WebGL, mouvement
  // réduit), on passe directement au tableau à palettes, puis au casino.
  const [parametres, setParametres] = useSearchParams()
  const [arrivee, setArrivee] = useState(arrivee3DPossible)
  const [retourMusee, setRetourMusee] = useState(false) // revenu au wagon-musée par la porte
  const [quaiPropose, setQuaiPropose] = useState(quaiSaute) // bouton « Commencer sur le quai »
  useEffect(() => {
    if (!arrivee3DPossible()) finirArrivee()
  }, [])
  // Bruits de salle (machines, jetons, bille) dans le casino, pas pendant l'arrivée.
  useEffect(() => {
    reglerAmbiance({ casino: !arrivee })
    return () => reglerAmbiance({ casino: false })
  }, [arrivee])
  // Fin de l'arrivée : le menu s'ouvre (« Entrer dans le casino »), car c'est un clic qui
  // verrouille la souris pour regarder.
  function finDeLArrivee() {
    setArrivee(false)
    setMenuOuvert(true)
    // Retour depuis le wagon-musée : la traversée continue, rien à relancer.
    if (retourMusee) setRetourMusee(false)
    else finirArrivee()
  }
  // Mouvement réduit : le visiteur demande quand même l'arrivée depuis le menu du hall.
  function commencerSurLeQuai() {
    setQuaiPropose(false)
    revenirAuQuai()
    setArrivee(true)
  }
  // La porte dorée du hall ramène dans le wagon-musée (la navette roule toujours).
  function versLeMusee() {
    if (document.pointerLockElement) document.exitPointerLock()
    setRegardee(null)
    setPnjVise(null)
    setFeeRegardee(false)
    setFeeAppelee(false)
    setRetourMusee(true)
    setArrivee(true)
  }
  function parler(id) {
    if (id === PORTE_MUSEE.id) versLeMusee()
    else setPnjOuvert(id)
  }
  const [erreur3D, setErreur3D] = useState(false)
  const [Casino3D, setCasino3D] = useState(charger3D)
  const [focus, setFocus] = useState(null) // machine choisie (le visiteur s'y rend)
  const { t } = useTraduction()
  const { machine: traduire, lieu } = useContenus()
  const [ouvert, setOuvert] = useState(false) // panneau de jeu ouvert
  const [regardee, setRegardee] = useState(null) // machine visée et à portée
  const [menuOuvert, setMenuOuvert] = useState(true) // menu des touches (à l'arrivée, sur Échap)
  const [dejaEntre, setDejaEntre] = useState(false)
  const entrer = useRef(null) // fonction fournie par la scène pour reverrouiller la souris
  const { marquerJouee } = useMachinesJouees()
  const suivi = useRef(null) // fonction de la mini-carte, appelée quand le visiteur bouge
  const [zone, setZone] = useState('') // lieu actuel (nom de la zone du plan)
  const [pnjVise, setPnjVise] = useState(null) // personnage visé et à portée
  const [pnjOuvert, setPnjOuvert] = useState(null) // personnage à qui l'on parle
  const [feeRegardee, setFeeRegardee] = useState(false) // la fée Mémo est dans le viseur
  const [feeAppelee, setFeeAppelee] = useState(false) // la fée vient droit devant le regard
  const [feeAppelId, setFeeAppelId] = useState(0)
  const [feeOuverte, setFeeOuverte] = useState(false) // dialogue avec la fée Mémo ouvert
  const [guide, setGuide] = useState(null) // machine vers laquelle l'hôtesse emmène le visiteur
  const [annonce, setAnnonce] = useState('') // message du guidage (lu par les lecteurs d'écran)

  const machine = MACHINES.find((m) => m.id === focus) ?? null
  const machineRegardee = MACHINES.find((m) => m.id === regardee) ?? null
  const sans3D = !webgl || erreur3D

  const personnageVise = PERSONNAGES.find((p) => p.id === pnjVise) ?? null
  const dialogueOuvert = ouvert || Boolean(pnjOuvert) || feeOuverte // jeu ou conversation

  const choisir = useCallback(
    (id) => {
      if (id && !MACHINES.some((m) => m.id === id)) return false
      setFocus(id)
      setOuvert(Boolean(id))
      setOuvertureId(id ? crypto.randomUUID() : null)
      if (id) {
        marquerJouee(id)
        setDerniereMachine(id)
        pauseDemandee.current = true
        setMenuOuvert(true)
      }
      return true
    },
    [marquerJouee],
  )

  const surface = arrivee
    ? 'arrivee'
    : ouvert
      ? 'jeu'
      : pnjOuvert || feeOuverte
        ? 'personnage'
        : menuOuvert || sans3D
          ? 'accueil'
          : 'salle'
  useLayoutEffect(() => {
    controleur.publierContexte({ surface, machineId: focus, ouvertureId })
  }, [controleur, surface, focus, ouvertureId])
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
    pauseDemandee.current = true
    document.exitPointerLock?.()
    setMenuOuvert(true)
  }

  // Une machine ouverte est notée « jouée » (stockage du navigateur) après le rendu.
  useEffect(() => {
    if (ouvert && focus) marquerJouee(focus)
  }, [ouvert, focus, marquerJouee])

  // Lien direct vers une machine : /?machine=<id> l'ouvre, puis le paramètre est retiré
  // (ex. /?machine=jackpot).
  const demandee = parametres.get('machine')
  useEffect(() => {
    if (!demandee) return
    const ouverture = setTimeout(() => {
      if (MACHINES.some((m) => m.id === demandee)) choisir(demandee)
      setParametres(
        (p) => {
          p.delete('machine')
          return p
        },
        { replace: true },
      )
    }, 0)
    return () => clearTimeout(ouverture)
  }, [demandee, choisir, setParametres])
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
    if (sans3D) return
    pauseDemandee.current = false
    setDerniereMachine(null)
    setMenuOuvert(false)
    setDejaEntre(true)
    entrer.current?.() // verrouille la souris (autorisé : on est dans un clic)
  }

  // Souris libérée (Échap) hors d'un jeu : le menu s'ouvre. Reverrouillée : il se ferme.
  function quandImmersion(verrouillee) {
    if (verrouillee && pauseDemandee.current) {
      document.exitPointerLock?.()
      return
    }
    if (!verrouillee) {
      pauseDemandee.current = true
      dernierDeverrouillage.current = performance.now()
    }
    setMenuOuvert(!verrouillee)
  }

  // Échap sans souris verrouillée (sinon c'est le navigateur qui la gère) : ouvre ou ferme le menu.
  // Pas quand il ferme autre chose : tableau de bord de la traversée, annonce, champ…
  useEffect(() => {
    if (arrivee || dialogueOuvert) return // Échap ferme alors le jeu, la conversation ou l'arrivée
    function menu(e) {
      if (e.key !== 'Escape' || e.repeat || toucheHorsVisite(e)) return
      // Si la souris vient juste d'être libérée par ce même Échap, ne pas refermer le menu.
      if (menuOuvert && dejaEntre && performance.now() - dernierDeverrouillage.current > 300) {
        pauseDemandee.current = false
        setMenuOuvert(false)
      } else {
        ouvrirMenu()
      }
    }
    window.addEventListener('keydown', menu)
    return () => window.removeEventListener('keydown', menu)
  }, [arrivee, dialogueOuvert, menuOuvert, dejaEntre])

  // Appeler la fée Mémo (touche M) : elle vient droit devant le regard, ou ouvre la discussion
  // si elle est déjà devant toi.
  const appelerOuParlerFee = useEffectEvent(() => {
    if (feeAppelee || feeRegardee) {
      setFeeOuverte(true)
      return
    }
    setFeeAppelee(true)
    setFeeAppelId((n) => n + 1)
    setAnnonce(t('fee.appel'))
  })

  useEffect(() => {
    if (arrivee || dialogueOuvert || menuOuvert || sans3D) return
    function surToucheFee(e) {
      // La lettre M tapée (e.key), pas sa position QWERTY : en AZERTY, M est la touche
      // « Semicolon » et KeyM est la virgule.
      if (e.repeat || e.key?.toLowerCase() !== 'm' || toucheHorsVisite(e)) return
      e.preventDefault()
      appelerOuParlerFee()
    }
    window.addEventListener('keydown', surToucheFee)
    return () => window.removeEventListener('keydown', surToucheFee)
  }, [arrivee, dialogueOuvert, menuOuvert, sans3D])

  // F (ou Entrée hors d'un bouton) : jouer à la machine visée, discuter avec la fée, passer la
  // porte du wagon-musée ou parler au personnage visé.
  const porteVisee = pnjVise === PORTE_MUSEE.id
  const interagirAvecLaCible = useEffectEvent(() => {
    if (machineRegardee) choisir(machineRegardee.id)
    else if (feeRegardee) setFeeOuverte(true)
    else if (porteVisee) versLeMusee()
    else if (personnageVise) setPnjOuvert(personnageVise.id)
  })
  useEffect(() => {
    if (
      arrivee ||
      (!machineRegardee && !feeRegardee && !personnageVise && !porteVisee) ||
      dialogueOuvert ||
      menuOuvert
    )
      return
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
  }, [
    arrivee,
    machineRegardee,
    feeRegardee,
    personnageVise,
    porteVisee,
    dialogueOuvert,
    menuOuvert,
  ])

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
      <div className={`casino-scene${sans3D ? ' casino-scene-sans3d' : ''}`}>
        <CompteurJetons />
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
            <ListeMachines onChoisir={choisir} retourMachineId={derniereMachine} />
            {!dialogueOuvert && <Mascotte />}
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
                  onParler={parler}
                  guide={guide}
                  onArriveeGuide={arriveeGuide}
                  feeAppelee={feeAppelee}
                  feeAppelId={feeAppelId}
                  feeRegardee={feeRegardee}
                  onFeeRegardee={setFeeRegardee}
                  onParlerFee={() => setFeeOuverte(true)}
                  feeVisible={!preferencesMascotte.reduite || feeAppelee}
                />
              )}
            </Suspense>
          </ErreurBoundary>
        )}

        {/* Pendant l'arrivée (son code se charge encore), rien du casino par-dessus : sinon on
            verrait une demi-seconde le menu de bienvenue avant le quai. */}
        {!sans3D && !arrivee && (
          <>
            {!arrivee && !dialogueOuvert && !menuOuvert && (
              <span className="casino-viseur" aria-hidden="true" />
            )}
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
                  <button className="btn btn-small" onClick={() => choisir(machineRegardee.id)}>
                    {t('casino.jouer')} <kbd>{t('casino.toucheClic')}</kbd> <kbd>F</kbd>
                  </button>
                </>
              )}
              {!dialogueOuvert && !menuOuvert && !machineRegardee && feeRegardee && (
                <>
                  <span>{t('fee.nom')}</span>
                  <button className="btn btn-small" onClick={() => setFeeOuverte(true)}>
                    {t('fee.discuter')} <kbd>{t('casino.toucheClic')}</kbd> <kbd>F</kbd>
                  </button>
                </>
              )}
              {!dialogueOuvert && !menuOuvert && !machineRegardee && !feeRegardee && porteVisee && (
                <button className="btn btn-small" onClick={versLeMusee}>
                  {t('casino.versMusee')} <kbd>{t('casino.toucheClic')}</kbd> <kbd>F</kbd>
                </button>
              )}
              {!dialogueOuvert &&
                !menuOuvert &&
                !machineRegardee &&
                !feeRegardee &&
                personnageVise && (
                  <>
                    <Traduit valeur={lieu(personnageVise.nom)} />
                    <button
                      className="btn btn-small"
                      onClick={() => setPnjOuvert(personnageVise.id)}
                    >
                      {t('casino.parler')} <kbd>{t('casino.toucheClic')}</kbd> <kbd>F</kbd>
                    </button>
                  </>
                )}
            </div>
            {!dialogueOuvert && !menuOuvert && (
              <p className="casino-entrer">
                <kbd>M</kbd> {t('fee.appelerCourt')} · <kbd>{t('touche.echap')}</kbd>{' '}
                {t('casino.menuTouches')}
              </p>
            )}
            {!arrivee && !dialogueOuvert && menuOuvert && (
              <MenuPause
                premiereFois={!dejaEntre}
                onEntrer={entrerDansLaSalle}
                onQuai={quaiPropose && !dejaEntre ? commencerSurLeQuai : null}
              />
            )}
          </>
        )}
      </div>

      {arrivee && (
        // Hors ligne sans le code de l'arrivée : on passe directement au casino.
        <ErreurBoundary repli={null} onErreur={finDeLArrivee}>
          <Suspense fallback={null}>
            <Arrivee
              key={retourMusee ? 'musee' : 'quai'}
              lieu={retourMusee ? 'musee' : 'quai'}
              onFin={finDeLArrivee}
            />
          </Suspense>
        </ErreurBoundary>
      )}

      <PanneauMachine
        machine={machine}
        ouvert={ouvert}
        onFermer={(reprendre) => {
          choisir(null)
          if (!(reprendre && !arrivee && !sans3D)) ouvrirMenu()
        }}
        onRetour={() => {
          if (!arrivee && !sans3D) entrerDansLaSalle()
        }}
      />
      <PanneauPersonnage
        id={pnjOuvert}
        onFermer={() => setPnjOuvert(null)}
        onRetour={entrerDansLaSalle}
        onJouer={choisir}
        onGuider={guider}
      />
      <PanneauFee
        ouvert={feeOuverte}
        zone={zone}
        onFermer={() => {
          setFeeOuverte(false)
          setFeeAppelee(false)
        }}
        onRetour={entrerDansLaSalle}
        onJouer={choisir}
        onGuider={guider}
      />
    </div>
  )
}
