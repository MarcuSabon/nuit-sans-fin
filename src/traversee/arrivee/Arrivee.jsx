// Arrivée en navette : scène 3D jouée AVANT le casino, au choix du visiteur (« Arriver en
// navette » dans le menu de bienvenue, « Revoir l'arrivée en navette » dans le menu Échap,
// lien direct /?arrivee). Chargée avec lazy() : rien n'est téléchargé si on ne la voit pas.
//  1. Quai de Coquelles : on marche (mêmes touches que le casino), on parle à trois
//     personnages avec F, on suit la ligne dorée jusqu'à la porte du wagon ;
//  2. Embarquement : fondu, vue assise, la porte se ferme, annonce du conducteur, secousse ;
//  3. Trajet : le paysage défile derrière les fenêtres, puis le tunnel (mode sombre) ;
//  4. Frontière : le tableau à palettes (TableauPalettes.jsx) prend le relais, la
//     traversée démarre et l'interface passe en anglais.
// « Passer l'arrivée » et Échap à tout moment. L'ensemble est un <dialog> modal : la page
// dessous est inerte ; la 3D est aria-hidden, tout ce qui compte est doublé en HTML.
//
// Rendu : à la demande sur le quai (une image quand on bouge, comme le casino) ; continu
// seulement dans le wagon, pendant que le train roule (le paysage bouge à chaque image).
import { Canvas } from '@react-three/fiber'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTraduction } from '../../i18n/useTraduction'
import { declencher } from '../moteur'
import Interieur from './Interieur'
import { DEPART_QUAI } from './plan'
import Quai from './Quai'
import { preparerPendantLArrivee } from './souvenir'
import { REPLIQUES, TEXTES_ARRIVEE } from './textes'

const FONDU = 600
const ANNONCE_CONDUCTEUR = 600 // ms après l'arrivée dans le wagon
const DEPART_TRAIN = 2800 // le train démarre
const TRAJET = 15_000 // paysage, puis tunnel
const TUNNEL = 5000 // puis la frontière

const NOMS = { agent: 'perso.agent', douanier: 'perso.douanier', enfant: 'perso.enfant' }

export default function Arrivee({ onFin }) {
  const dialogue = useRef(null)
  const conteneur = useRef(null)
  const { t, langue } = useTraduction(TEXTES_ARRIVEE)
  const [phase, setPhase] = useState('quai') // quai | wagon | tunnel
  const [fondu, setFondu] = useState(false)
  const [cible, setCible] = useState(null) // personnage ou porte visé
  const [sourisVerrouillee, setSourisVerrouillee] = useState(false)
  const [conversation, setConversation] = useState(null) // { id, i }
  const [tampon, setTampon] = useState(0) // augmente à chaque tampon du douanier
  const [sousTitre, setSousTitre] = useState('') // annonce du conducteur (lue et affichée)
  const [debutWagon, setDebutWagon] = useState(0)
  const [depart, setDepart] = useState(0)
  const fini = useRef(false)
  const minuteries = useRef([])

  const plus = (ms, f) => minuteries.current.push(setTimeout(f, ms))
  useEffect(() => () => minuteries.current.forEach(clearTimeout), [])

  // Ouverture en modal ; le focus va sur la scène (pas sur un bouton : Espace sert à sauter).
  useEffect(() => {
    const d = dialogue.current
    if (!d.open) d.showModal()
    conteneur.current?.focus()
    preparerPendantLArrivee()
  }, [])

  const terminer = useCallback(() => {
    if (fini.current) return
    fini.current = true
    if (document.pointerLockElement) document.exitPointerLock()
    dialogue.current?.close()
    onFin()
  }, [onFin])

  function embarquer() {
    if (phase !== 'quai' || fondu) return
    setConversation(null)
    setFondu(true)
    plus(FONDU, () => {
      setPhase('wagon')
      setDebutWagon(Date.now())
      setFondu(false)
      plus(ANNONCE_CONDUCTEUR, () => setSousTitre(t('arrivee.annonce')))
      plus(DEPART_TRAIN, () => setDepart(Date.now()))
      plus(DEPART_TRAIN + TRAJET, () => {
        setSousTitre('')
        setPhase('tunnel')
        declencher('entree-tunnel') // l'interface passe en mode sombre
      })
      plus(DEPART_TRAIN + TRAJET + TUNNEL, terminer)
    })
  }

  function parler(id) {
    if (conversation?.id === id) {
      suivante()
      return
    }
    setConversation({ id, i: 0 })
  }

  function suivante() {
    if (!conversation) return
    const { id, i } = conversation
    if (i + 1 >= REPLIQUES[id].length) {
      setConversation(null)
      return
    }
    setConversation({ id, i: i + 1 })
    // Dernière réplique du douanier : le tampon s'imprime à l'écran.
    if (id === 'douanier' && i + 1 === REPLIQUES.douanier.length - 1) setTampon((n) => n + 1)
  }

  function interagir() {
    if (conversation && (!cible || cible === conversation.id)) suivante()
    else if (cible === 'porte') embarquer()
    else if (cible) parler(cible)
  }

  // F (ou Entrée sur la scène) : parler, passer à la suite, monter à bord.
  const interagirRef = useRef(interagir)
  useEffect(() => {
    interagirRef.current = interagir
  })
  useEffect(() => {
    if (phase !== 'quai') return undefined
    const touche = (e) => {
      if (e.repeat) return
      const surScene = e.target === conteneur.current || e.target === document.body
      if (!(e.code === 'KeyF' || (e.key === 'Enter' && surScene))) return
      e.preventDefault()
      interagirRef.current()
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [phase])

  const repliques = conversation ? REPLIQUES[conversation.id] : null
  const replique = repliques ? repliques[conversation.i][langue === 'en' ? 1 : 0] : ''
  const nomCible = cible && cible !== 'porte' ? t(NOMS[cible]) : null

  return (
    <dialog
      ref={dialogue}
      className="arrivee"
      aria-labelledby="arrivee-titre"
      onCancel={(e) => {
        e.preventDefault() // Échap : on passe l'arrivée
        terminer()
      }}
    >
      <div ref={conteneur} className="arrivee-scene" tabIndex={-1}>
        <div className="arrivee-canvas" aria-hidden="true">
          <Canvas
            frameloop={phase === 'quai' ? 'demand' : 'always'}
            dpr={[1, 1.5]}
            camera={{ position: [DEPART_QUAI.x, 1.6, DEPART_QUAI.z], fov: 70 }}
          >
            {phase === 'quai' ? (
              <Quai onCible={setCible} onVerrou={setSourisVerrouillee} bloque={fondu} />
            ) : (
              <Interieur
                debut={debutWagon}
                depart={depart}
                tunnel={phase === 'tunnel'}
                onVerrou={setSourisVerrouillee}
              />
            )}
          </Canvas>
        </div>

        <header className="arrivee-entete">
          <h2 id="arrivee-titre">
            <span aria-hidden="true">
              {phase === 'quai' ? '🚉' : phase === 'wagon' ? '🚆' : '🌑'}
            </span>{' '}
            {t(
              phase === 'quai'
                ? 'arrivee.quai'
                : phase === 'wagon'
                  ? 'arrivee.wagon'
                  : 'arrivee.tunnel',
            )}
          </h2>
          <p>
            {t(
              phase === 'quai'
                ? 'arrivee.quaiAide'
                : phase === 'wagon'
                  ? 'arrivee.wagonAide'
                  : 'arrivee.tunnelAide',
            )}
          </p>
          {phase === 'quai' && (
            <button type="button" className="btn btn-secondary btn-small" onClick={embarquer}>
              <span aria-hidden="true">🚪</span> {t('arrivee.directement')}
            </button>
          )}
        </header>

        <button type="button" className="btn btn-small arrivee-passer" onClick={terminer}>
          {t('arrivee.passer')} <span aria-hidden="true">⏭</span>
        </button>

        {/* Souris libre (Échap, changement de fenêtre, refus du navigateur) : on le dit, au
            centre, à la place du viseur. Le clic traverse le message jusqu'à la scène. */}
        {sourisVerrouillee ? (
          phase === 'quai' && <span className="casino-viseur" aria-hidden="true" />
        ) : (
          <p className="arrivee-cliquer" aria-hidden="true">
            🖱️ {t('arrivee.cliquerCourt')}
          </p>
        )}

        {/* Ce qu'on vise, annoncé : la 3D elle-même est aria-hidden. */}
        <div className="arrivee-bulle" aria-live="polite">
          {phase === 'quai' && !fondu && cible && conversation?.id !== cible && (
            <button
              type="button"
              className="btn btn-small"
              onClick={() => (cible === 'porte' ? embarquer() : parler(cible))}
            >
              {cible === 'porte' ? t('arrivee.monter') : t('arrivee.parler', { nom: nomCible })}{' '}
              <kbd>F</kbd>
            </button>
          )}
        </div>

        <div className="arrivee-conversation" aria-live="polite">
          {conversation && (
            <>
              <p className="arrivee-nom">{t(NOMS[conversation.id])}</p>
              <p key={`${conversation.id}-${conversation.i}`}>{replique}</p>
              <div className="row">
                <button type="button" className="btn btn-small" onClick={suivante}>
                  {conversation.i + 1 < repliques.length
                    ? t('arrivee.suivant')
                    : t('arrivee.fermer')}{' '}
                  <kbd>F</kbd>
                </button>
              </div>
            </>
          )}
        </div>

        {tampon > 0 && (
          <div key={tampon} className="arrivee-tampon">
            <p aria-hidden="true">
              <span>🛂</span> {t('arrivee.tampon')}
            </p>
            <p className="visually-hidden" role="status">
              {t('arrivee.tamponAnnonce')}
            </p>
          </div>
        )}

        <p className="arrivee-sous-titre" aria-live="polite">
          {sousTitre && (
            <>
              <span aria-hidden="true">📢 </span>
              {sousTitre}
            </>
          )}
        </p>

        {phase === 'quai' && (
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
