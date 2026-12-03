// Arrivée en navette : scène 3D jouée AVANT le casino, au choix du visiteur (« Arriver en
// navette » dans le menu de bienvenue, « Revoir l'arrivée en navette » dans le menu Échap,
// lien direct /?arrivee). Chargée avec lazy() : rien n'est téléchargé si on ne la voit pas.
//  1. Quai de Coquelles (quai/) : on marche (mêmes touches que le casino), on parle à trois
//     personnages avec F, on suit la ligne dorée jusqu'à la porte du wagon ;
//  2. Embarquement : fondu, vue assise, la porte se ferme, annonce du conducteur, secousse ;
//  3. Trajet (wagon/) : le paysage défile derrière les fenêtres, puis le tunnel (mode sombre) ;
//  4. Frontière : le tableau à palettes (TableauPalettes.jsx) prend le relais, la
//     traversée démarre et l'interface passe en anglais.
// Phases et horaires : parcours.js. Regard, déplacement, interaction : premiere-personne/.
// « Passer l'arrivée » et Échap à tout moment. L'ensemble est un <dialog> modal : la page
// dessous est inerte ; la 3D est aria-hidden, tout ce qui compte est doublé en HTML.
//
// Rendu : à la demande sur le quai (une image quand on bouge, comme le casino) ; continu
// seulement dans le wagon, pendant que le train roule (le paysage bouge à chaque image).
import { Canvas } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { useTraduction } from '../../i18n/useTraduction'
import { declencher } from '../moteur'
import BulleInteraction from './interface/BulleInteraction'
import Conversation from './interface/Conversation'
import { NOMS, useConversation } from './interface/useConversation'
import EnteteArrivee from './interface/EnteteArrivee'
import SousTitre from './interface/SousTitre'
import Tampon from './interface/Tampon'
import Visee from './interface/Visee'
import { useToucheInteraction } from './premiere-personne/interaction'
import { useParcours } from './parcours'
import { DEPART_QUAI } from './plan'
import Quai from './quai/Quai'
import { preparerPendantLArrivee } from './souvenir'
import { TEXTES_ARRIVEE } from './textes'
import Interieur from './wagon/Interieur'

export default function Arrivee({ onFin }) {
  const dialogue = useRef(null)
  const conteneur = useRef(null)
  const { t } = useTraduction(TEXTES_ARRIVEE)
  const [cible, setCible] = useState(null) // personnage ou porte visé
  const [sourisVerrouillee, setSourisVerrouillee] = useState(false)
  const discussion = useConversation()
  const { conversation } = discussion

  const parcours = useParcours({
    texteAnnonce: t('arrivee.annonce'),
    onTunnel: () => declencher('entree-tunnel'), // l'interface passe en mode sombre
    onFin: () => {
      if (document.pointerLockElement) document.exitPointerLock()
      dialogue.current?.close()
      onFin()
    },
  })
  const { phase, scene, fondu } = parcours
  const surLeQuai = phase === 'quai'

  // Ouverture en modal ; le focus va sur la scène (pas sur un bouton : Espace sert à sauter).
  useEffect(() => {
    const d = dialogue.current
    if (!d.open) d.showModal()
    conteneur.current?.focus()
    preparerPendantLArrivee()
  }, [])

  function embarquer() {
    discussion.fermer()
    parcours.embarquer()
  }

  function activer(id) {
    if (id === 'porte') embarquer()
    else discussion.parler(id)
  }

  // F (ou Entrée sur la scène) : parler, passer à la suite, monter à bord.
  useToucheInteraction(
    surLeQuai,
    () => {
      if (conversation && (!cible || cible === conversation.id)) discussion.suivante()
      else if (cible) activer(cible)
    },
    conteneur,
  )

  const libelleBulle =
    surLeQuai && cible && conversation?.id !== cible
      ? cible === 'porte'
        ? t('arrivee.monter')
        : t('arrivee.parler', { nom: t(NOMS[cible]) })
      : null

  return (
    <dialog
      ref={dialogue}
      className="arrivee"
      aria-labelledby="arrivee-titre"
      onCancel={(e) => {
        e.preventDefault() // Échap : on passe l'arrivée
        parcours.terminer()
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
              <Quai onCible={setCible} onVerrou={setSourisVerrouillee} bloque={fondu} />
            ) : (
              <Interieur
                debut={parcours.debutWagon}
                depart={parcours.depart}
                tunnel={phase === 'tunnel'}
                onVerrou={setSourisVerrouillee}
              />
            )}
          </Canvas>
        </div>

        <EnteteArrivee
          lieu={scene === 'quai' ? 'quai' : phase === 'tunnel' ? 'tunnel' : 'wagon'}
          onEmbarquer={scene === 'quai' ? embarquer : null}
        />

        <button type="button" className="btn btn-small arrivee-passer" onClick={parcours.terminer}>
          {t('arrivee.passer')} <span aria-hidden="true">⏭</span>
        </button>

        <Visee verrouillee={sourisVerrouillee} viseur={scene === 'quai'} />
        <BulleInteraction libelle={libelleBulle} onActiver={() => activer(cible)} />
        <Conversation conversation={conversation} onSuivante={discussion.suivante} />
        <Tampon key={discussion.tampon} numero={discussion.tampon} />
        <SousTitre texte={parcours.annonce} />

        {scene === 'quai' && (
          <p className="arrivee-touches">
            {t('arrivee.touches')}
            <br />
            <span className="hint">{t('arrivee.cliquer')}</span>
          </p>
        )}

        <div className={`arrivee-fondu${fondu ? ' actif' : ''}`} aria-hidden="true" />
      </div>
    </dialog>
  )
}
