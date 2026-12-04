// Arrivée en navette : scène 3D jouée AVANT le casino, au choix du visiteur (« Arriver en
// navette » dans le menu de bienvenue, « Revoir l'arrivée en navette » dans le menu Échap,
// lien direct /?arrivee), et lieu où l'on peut revenir pendant la traversée (« Retourner
// dans le train » : lieu = 'wagon'). Chargée avec lazy() : rien n'est téléchargé avant.
//  1. Quai de Coquelles (quai/) : on marche, on parle à trois personnages avec F, on suit la
//     ligne dorée jusqu'à la porte du wagon ;
//  2. Embarquement : fondu, on est assis, la porte se ferme, annonce, le train démarre et la
//     traversée commence (remous, tunnel, frontière, surprises) ;
//  3. Wagon (wagon/) : on y reste autant qu'on veut. Assis ou debout (F / Espace), on parle
//     à l'enfant et au passager, l'écran d'information ouvre le tableau de bord, le chariot
//     pose une devinette, la table familiale lance la pause en famille (famille/) ;
//  4. La porte dorée au bout du wagon s'ouvre sur le soufflet et le wagon-musée (musee/,
//     idée et décor de mpsabon) : une vitrine par invention, dont on lit le cartel avec F ;
//  5. Tout au bout du musée, la porte dorée du casino : la traversée continue. Dans le casino,
//     la porte dorée du hall ramène devant elle (lieu = 'musee').
// Phases : parcours.js. Regard, déplacement, interaction : premiere-personne/.
// « Passer l'arrivée » / « Aller au casino » à tout moment ; « Que faire ici ? » liste toutes
// les actions en boutons. L'ensemble est un <dialog> modal : la page dessous est inerte ;
// la 3D est aria-hidden, tout ce qui compte est doublé en HTML.
// Écran dégagé : l'en-tête se replie en une ligne, et le bas de l'écran ne montre qu'une
// chose à la fois (conversation, annonce du conducteur ou de la frontière en file d'attente,
// carte d'événement, ou l'aide des touches au début de chaque phase).
//
// Rendu : à la demande sur le quai ; continu dans le wagon (le paysage défile).
import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import CompteurJetons from '../../components/CompteurJetons'
import { usePrefereMoinsDeMouvement } from '../../hooks/usePrefereMoinsDeMouvement'
import { useProgression } from '../../hooks/useProgression'
import { useTraduction } from '../../i18n/useTraduction'
import { declencherAleatoire } from '../aleatoires'
import { EVENEMENTS, texteEvenement } from '../evenements'
import PanneauFamille from '../famille/PanneauFamille'
import { ouvrirRegie, useRegieOuverte } from '../ouvertureRegie'
import { FRONTIERE } from '../scenario'
import { TEXTES_TRAVERSEE } from '../textes'
import AideTouches from './interface/AideTouches'
import AnnonceFrontiere from './interface/AnnonceFrontiere'
import BulleInteraction from './interface/BulleInteraction'
import Conversation from './interface/Conversation'
import EnteteArrivee from './interface/EnteteArrivee'
import QueFaire from './interface/QueFaire'
import SousTitre from './interface/SousTitre'
import Tampon from './interface/Tampon'
import ToutDebloque from './interface/ToutDebloque'
import { NOMS, nomDe, useConversation } from './interface/useConversation'
import { useFileAnnonces } from './interface/useFileAnnonces'
import { RappelSouris, Viseur } from './interface/Visee'
import { useParcours } from './parcours'
import { useToucheInteraction } from './premiere-personne/interaction'
import {
  debloquer,
  estVerrouillee,
  prixSuivant,
  toutDebloque,
  useDebloques,
} from './musee/deblocages'
import { DEPART_QUAI, EXPOSITION } from './plan'
import Quai from './quai/Quai'
import { demarrerTraversee, oublierTraverseePrecedente, preparerPendantLArrivee } from './souvenir'
import { PLAQUE, TEXTES_ARRIVEE } from './textes'
import { ouvrirFamille, signalerDansLeTrain, signalerMessageArrivee, useTrain } from './train'
import { useFrontiereDuTrain } from './useFrontiereDuTrain'
import { useTrajet } from './useTrajet'
import Interieur from './wagon/Interieur'

// Vitrines du wagon-musée : `expo-<id>` → invention.
const EXPOSEES = new Map(EXPOSITION.map(({ inv }) => [`expo-${inv.id}`, inv]))

const ACTIONS_QUAI = ['agent', 'douanier', 'enfant', 'porte']
const ACTIONS_WAGON = ['ecran', 'famille', 'chariot', 'enfant-train', 'passager']

const libererSouris = () => document.pointerLockElement && document.exitPointerLock()

export default function Arrivee({ lieu = 'quai', onFin }) {
  const dialogue = useRef(null)
  const conteneur = useRef(null)
  const { t, langue } = useTraduction(TEXTES_ARRIVEE)
  const { t: tt } = useTraduction(TEXTES_TRAVERSEE)
  const reduit = usePrefereMoinsDeMouvement()
  const [cible, setCible] = useState(null) // personnage, porte ou objet visé
  const [sourisVerrouillee, setSourisVerrouillee] = useState(false)
  const [posture, setPosture] = useState(lieu === 'quai' ? 'assis' : 'debout')
  const [auMusee, setAuMusee] = useState(lieu === 'musee') // dans le soufflet ou le musée
  const [queFaire, setQueFaire] = useState(false)
  const [bravo, setBravo] = useState(false) // pop-up « tout débloqué »
  const discussion = useConversation()
  const { conversation } = discussion
  const { famille, carte: carteAffichee } = useTrain()
  const regieOuverte = useRegieOuverte()
  const { jetons, depenserJetons } = useProgression()
  useDebloques() // les vitrines et la bulle suivent les déblocages

  const parcours = useParcours({
    lieu,
    texteAnnonce: t('arrivee.annonce'),
    onDepart: demarrerTraversee, // le train démarre : la traversée commence
    onFin: () => {
      libererSouris()
      dialogue.current?.close()
      onFin()
    },
  })
  const { phase, scene, fondu } = parcours
  const surLeQuai = phase === 'quai'
  const dansLeWagon = phase === 'wagon'
  const trajet = useTrajet()
  const frontiere = useFrontiereDuTrain(dansLeWagon)

  // Annonces du conducteur et de la frontière : l'une après l'autre, jamais avec une carte
  // d'événement ni pendant une conversation.
  const file = useFileAnnonces(Boolean(conversation) || carteAffichee)
  const { ajouter } = file
  useEffect(() => {
    if (parcours.annonce) ajouter({ cle: `conducteur-${parcours.debutWagon}`, duree: 8000 })
  }, [parcours.annonce, parcours.debutWagon, ajouter])
  const annonceFrontiere = frontiere.annonce
  useEffect(() => {
    if (annonceFrontiere)
      ajouter({ cle: `frontiere-${annonceFrontiere.n}`, duree: 7000, ...annonceFrontiere })
  }, [annonceFrontiere, ajouter])
  const enCours = file.courant
  const messageBas = conversation ? 'conversation' : file.enAttente ? 'annonce' : null
  useEffect(() => {
    signalerMessageArrivee(messageBas)
  }, [messageBas])
  useEffect(() => () => signalerMessageArrivee(null), [])

  // Ouverture en modal ; le focus va sur la scène (pas sur un bouton : Espace a un rôle).
  useEffect(() => {
    const d = dialogue.current
    if (!d.open) d.showModal()
    conteneur.current?.focus()
    preparerPendantLArrivee()
  }, [])
  // Sur le quai, le train est en gare : une traversée d'une visite précédente est oubliée.
  useEffect(() => {
    if (lieu === 'quai') oublierTraverseePrecedente()
  }, [lieu])

  // Le tableau à palettes et les annonces savent qu'on est dans le train.
  useEffect(() => {
    signalerDansLeTrain(scene === 'wagon')
  }, [scene])
  useEffect(() => () => signalerDansLeTrain(false), [])

  const revenirALaScene = () => conteneur.current?.focus()

  // Un Échap qui vient de fermer un autre panneau (tableau de bord, liste…) ne compte pas
  // pour le wagon : Chrome peut annuler plusieurs <dialog> d'un coup.
  const autreAnnuleLe = useRef(0)
  useEffect(() => {
    const noter = (e) => {
      if (e.target !== dialogue.current) autreAnnuleLe.current = Date.now()
    }
    document.addEventListener('cancel', noter, true)
    return () => document.removeEventListener('cancel', noter, true)
  }, [])

  function activer(id) {
    switch (id) {
      case 'porte':
        discussion.fermer()
        parcours.embarquer()
        break
      case 'se-lever':
        setPosture('debout')
        break
      case 'siege':
        setPosture('assis')
        break
      case 'porte-musee':
        discussion.fermer()
        parcours.ouvrirMusee()
        break
      case 'porte-casino':
        discussion.fermer()
        parcours.versLeCasino()
        break
      case 'ecran':
        libererSouris()
        ouvrirRegie()
        break
      case 'chariot':
        libererSouris()
        declencherAleatoire('friandises')
        break
      case 'famille':
        libererSouris()
        discussion.fermer()
        ouvrirFamille()
        break
      default: {
        // Souvenir du futur verrouillé : on le débloque si l'on a assez de jetons (la bulle
        // annonce le prix et le solde) ; sinon, le cartel dit comment en gagner.
        const inv = EXPOSEES.get(id)
        if (inv && estVerrouillee(inv) && depenserJetons(prixSuivant())) {
          debloquer(inv.id)
          if (toutDebloque()) {
            libererSouris()
            setBravo(true)
          }
        }
        discussion.parler(id)
      }
    }
  }

  const occupe = queFaire || bravo || famille || regieOuverte
  // F (ou Entrée sur la scène) : parler, passer à la suite, se lever, agir sur la cible.
  useToucheInteraction(
    (surLeQuai || dansLeWagon) && !occupe,
    () => {
      if (conversation && (!cible || cible === conversation.id)) discussion.suivante()
      else if (dansLeWagon && posture === 'assis') setPosture('debout')
      else if (cible) activer(cible)
    },
    conteneur,
  )

  // Assis, Espace aussi fait se lever (un bouton qui a le focus garde son rôle).
  useEffect(() => {
    if (!dansLeWagon || posture !== 'assis' || occupe) return undefined
    const touche = (e) => {
      if (e.code !== 'Space' || e.repeat) return
      if (e.target instanceof Element && e.target.closest('button, a, input, dialog dialog')) return
      e.preventDefault()
      setPosture('debout')
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [dansLeWagon, posture, occupe])

  const libelle = (id) => {
    if (id === 'se-lever') return t('wagon.seLever')
    if (surLeQuai && id !== 'porte') return t('arrivee.parler', { nom: t(NOMS[id]) })
    if (id.startsWith('expo-')) {
      const nom = nomDe(id, t, langue)
      if (estVerrouillee(EXPOSEES.get(id))) {
        const prix = prixSuivant()
        // Assez de jetons : F débloque. Sinon, la bulle dit le prix avant toute action.
        return t(jetons >= prix ? 'cible.debloquer' : 'cible.verrouillee', { nom, prix, jetons })
      }
      return t('cible.lire', { nom })
    }
    return t(`cible.${id}`)
  }
  let libelleBulle = null
  if (!occupe && (!conversation || conversation.id !== cible)) {
    if (dansLeWagon && posture === 'assis') libelleBulle = libelle('se-lever')
    else if ((surLeQuai || dansLeWagon) && cible) libelleBulle = libelle(cible)
  }
  // Toutes les actions, sans viser ni marcher : le musée et le casino sont joignables d'ici.
  const actionsTrain = [
    posture === 'assis' ? 'se-lever' : 'siege',
    ...(parcours.ouverture ? [] : ['porte-musee']),
    'cartels',
    'porte-casino',
    ...ACTIONS_WAGON,
  ]
  const actions = (surLeQuai ? ACTIONS_QUAI : actionsTrain).map((id) => ({
    id,
    libelle: libelle(id),
  }))

  // Écran d'information : carte du trajet (textes déjà traduits).
  const gare = (g) => tt(`gare.${g}`)
  const heure = !trajet.active
    ? t('ecran.enGare')
    : trajet.enEscale
      ? t('ecran.escale')
      : t('ecran.arrivee', { min: trajet.min })
  const message = trajet.dernier
    ? `${EVENEMENTS[trajet.dernier].symbole} ${texteEvenement(trajet.dernier, langue).titre}`
    : t('ecran.bienvenue')
  const depart = gare(trajet.depart)
  const arrivee = gare(trajet.arrivee)
  const carte = useMemo(
    () => ({ depart, arrivee, fraction: trajet.fraction, frontiere: FRONTIERE, heure, message }),
    [depart, arrivee, trajet.fraction, heure, message],
  )
  const palettes = useMemo(
    () => frontiere.palettes && { ...frontiere.palettes, titre: t('ecran.frontiere') },
    [frontiere.palettes, t],
  )
  const roule = Boolean(parcours.depart) && trajet.active && !trajet.enEscale && trajet.fraction < 1

  const touches = t(surLeQuai ? 'arrivee.touches' : 'wagon.touches')
  const aide = surLeQuai
    ? 'arrivee.quaiAide'
    : auMusee
      ? lieu === 'musee'
        ? 'musee.retourAide'
        : 'musee.aide'
      : trajet.tunnel
        ? 'wagon.tunnelAide'
        : posture === 'assis'
          ? 'wagon.assisAide'
          : 'wagon.deboutAide'

  return (
    <dialog
      ref={dialogue}
      className="arrivee"
      aria-labelledby="arrivee-titre"
      onCancel={(e) => {
        e.preventDefault()
        if (Date.now() - autreAnnuleLe.current < 400) return
        // Échap : sur le quai, on passe l'arrivée ; dans le wagon, la liste des actions.
        if (surLeQuai) parcours.terminer()
        else if (dansLeWagon) setQueFaire(true)
      }}
    >
      <div ref={conteneur} className="arrivee-scene" tabIndex={-1}>
        <div className="arrivee-canvas" aria-hidden="true">
          <Canvas
            frameloop={scene === 'quai' ? 'demand' : 'always'}
            dpr={[1, 1.5]}
            camera={{ position: [DEPART_QUAI.x, 1.6, DEPART_QUAI.z], fov: 70 }}
          >
            {scene === 'quai' ? (
              <Quai onCible={setCible} onVerrou={setSourisVerrouillee} bloque={fondu || occupe} />
            ) : (
              <Interieur
                roule={roule}
                tunnel={trajet.tunnel}
                debutWagon={parcours.debutWagon}
                depart={parcours.depart}
                remous={trajet.remous}
                reduit={reduit}
                posture={posture}
                entree={lieu === 'musee' ? 'musee' : lieu === 'wagon' ? 'vestibule' : 'place'}
                bloque={fondu || occupe}
                ouverture={parcours.ouverture}
                carte={carte}
                palettes={palettes}
                plaque={PLAQUE}
                onCible={setCible}
                onVerrou={setSourisVerrouillee}
                onMusee={setAuMusee}
              />
            )}
          </Canvas>
        </div>

        <EnteteArrivee
          lieu={scene === 'quai' ? 'quai' : auMusee ? 'musee' : trajet.tunnel ? 'tunnel' : 'wagon'}
          aide={aide}
          onEmbarquer={surLeQuai ? () => activer('porte') : null}
          onQueFaire={() => {
            libererSouris()
            setQueFaire(true)
          }}
        />

        {/* Le solde, en haut au centre : on en dépense au wagon-musée. */}
        <CompteurJetons titre={false} className="arrivee-jetons" />

        <button
          type="button"
          className="btn btn-small arrivee-passer"
          onClick={scene === 'quai' ? parcours.terminer : parcours.versLeCasino}
        >
          {scene === 'quai' ? t('arrivee.passer') : t('arrivee.allerCasino')}{' '}
          <span aria-hidden="true">⏭</span>
        </button>

        <Viseur
          verrouillee={sourisVerrouillee}
          viseur={surLeQuai || (dansLeWagon && posture === 'debout')}
        />
        <BulleInteraction
          libelle={libelleBulle}
          onActiver={() => activer(posture === 'assis' && dansLeWagon ? 'se-lever' : cible)}
        />
        <Tampon key={discussion.tampon} numero={discussion.tampon} />

        {/* Bas de l'écran : le rappel de la souris, puis une seule chose à la fois. */}
        <div className="arrivee-bas">
          <RappelSouris verrouillee={sourisVerrouillee} />
          <Conversation conversation={conversation} onSuivante={discussion.suivante} />
          <SousTitre texte={enCours?.cle.startsWith('conducteur') ? t('arrivee.annonce') : ''} />
          <AnnonceFrontiere annonce={enCours?.cle.startsWith('frontiere') ? enCours : null} />
          {!fondu && (surLeQuai || dansLeWagon) && (
            <AideTouches
              phase={phase}
              texte={touches}
              masquee={Boolean(conversation || enCours || carteAffichee)}
            />
          )}
        </div>

        <div className={`arrivee-fondu${fondu ? ' actif' : ''}`} aria-hidden="true" />
      </div>

      <QueFaire
        ouvert={queFaire}
        actions={actions}
        touches={touches}
        onChoisir={activer}
        onFermer={() => {
          setQueFaire(false)
          revenirALaScene()
        }}
      />
      <ToutDebloque
        ouvert={bravo}
        onFermer={() => {
          setBravo(false)
          revenirALaScene()
        }}
      />
      <PanneauFamille onRetour={revenirALaScene} />
    </dialog>
  )
}
