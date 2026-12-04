// Arrivée en navette : la visite commence toujours ici, AVANT le casino (Casino.jsx).
// Chargée avec lazy() : sans WebGL ou en mouvement réduit, elle n'est pas téléchargée.
//  1. Quai de Coquelles : on marche (mêmes touches que le casino), on parle à trois
//     personnages avec F, on suit la ligne dorée jusqu'à la porte du wagon ;
//  2. À bord : fondu, la porte se ferme, annonce du conducteur, secousse ; on marche dans le
//     wagon pendant que le paysage défile, puis le tunnel (mode sombre) ;
//  3. Vers l'avant : le wagon-musée, une vitrine par invention à droite et à gauche (F lit
//     le cartel) ; tout au bout, la porte dorée du casino ;
//  4. On la franchit : le tableau à palettes (TableauPalettes.jsx) prend le relais, la
//     traversée démarre et l'interface passe en anglais.
// « Passer l'arrivée » et Échap à tout moment. L'ensemble est un <dialog> modal : la page
// dessous est inerte ; la 3D est aria-hidden, tout ce qui compte est doublé en HTML.
//
// Rendu : à la demande sur le quai (une image quand on bouge, comme le casino) ; continu
// à bord, où le paysage bouge à chaque image.
import { Canvas } from '@react-three/fiber'
import { useCallback, useEffect, useRef, useState } from 'react'
import { inventionTraduite } from '../../i18n/contenus'
import { useTraduction } from '../../i18n/useTraduction'
import { declencher } from '../moteur'
import Interieur from './Interieur'
import { DEPART_MUSEE, DEPART_QUAI, DEPART_WAGON, EXPOSITION, SEUIL_CASINO } from './plan'
import Quai from './Quai'
import { preparerPendantLArrivee } from './souvenir'
import { REPLIQUES, TEXTES_ARRIVEE } from './textes'

const FONDU = 600
const ANNONCE_CONDUCTEUR = 600 // ms après l'arrivée dans le wagon
const DEPART_TRAIN = 2800 // le train démarre
const TRAJET = 25_000 // paysage, puis tunnel jusqu'à ce qu'on entre dans le casino

const NOMS = { agent: 'perso.agent', douanier: 'perso.douanier', enfant: 'perso.enfant' }
const EXPOSEES = new Map(EXPOSITION.map(({ inv }) => [`expo-${inv.id}`, inv]))

/** depuis : 'quai' (début de la visite) ou 'musee' (retour par la porte dorée du casino). */
export default function Arrivee({ onFin, depuis = 'quai' }) {
  const retour = depuis === 'musee'
  const dialogue = useRef(null)
  const conteneur = useRef(null)
  const { t, langue } = useTraduction(TEXTES_ARRIVEE)
  const [phase, setPhase] = useState(retour ? 'train' : 'quai') // quai | train
  // Au retour, la navette roule déjà dans le tunnel, porte fermée.
  const [tunnel, setTunnel] = useState(retour)
  const [debout, setDebout] = useState(retour) // assis dans le wagon, puis debout
  const [fondu, setFondu] = useState(false)
  const [cible, setCible] = useState(null) // personnage ou porte visé
  const [conversation, setConversation] = useState(null) // { id, i }
  const [tampon, setTampon] = useState(0) // augmente à chaque tampon du douanier
  const [sousTitre, setSousTitre] = useState('') // annonce du conducteur (lue et affichée)
  const [debutWagon, setDebutWagon] = useState(0)
  const [depart, setDepart] = useState(() => (retour ? Date.now() - 60_000 : 0))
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
      setPhase('train')
      setCible(null)
      setDebutWagon(Date.now())
      setFondu(false)
      plus(ANNONCE_CONDUCTEUR, () => setSousTitre(t('arrivee.annonce')))
      plus(ANNONCE_CONDUCTEUR + 9000, () => setSousTitre(''))
      plus(DEPART_TRAIN, () => setDepart(Date.now()))
      plus(DEPART_TRAIN + TRAJET, () => {
        setTunnel(true)
        declencher('entree-tunnel') // l'interface passe en mode sombre
      })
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
    if (i + 1 >= repliquesDe(id).length) {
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
    else if (cible === 'casino') terminer()
    else if (cible) parler(cible)
  }

  // Répliques d'un personnage, ou cartel d'une vitrine du wagon-musée (une seule « page »).
  function repliquesDe(id) {
    if (REPLIQUES[id]) return REPLIQUES[id].map((r) => r[langue === 'en' ? 1 : 0])
    const inv = EXPOSEES.get(id)
    if (!inv) return []
    const { annee, resume } = inventionTraduite(inv, langue)
    const mention = inv.fiction ? ` (${t('train.futur')})` : ''
    return [`${annee}${mention} · ${resume.texte}`]
  }
  function nomDe(id) {
    if (NOMS[id]) return t(NOMS[id])
    const inv = EXPOSEES.get(id)
    return inv ? inventionTraduite(inv, langue).nom.texte : null
  }

  // F (ou Entrée sur la scène) : parler, passer à la suite, monter à bord.
  const interagirRef = useRef(interagir)
  useEffect(() => {
    interagirRef.current = interagir
  })
  useEffect(() => {
    const touche = (e) => {
      if (e.repeat) return
      const surScene = e.target === conteneur.current || e.target === document.body
      if (!(e.code === 'KeyF' || (e.key === 'Enter' && surScene))) return
      e.preventDefault()
      interagirRef.current()
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [])

  // À bord : on franchit la porte dorée du casino en avançant.
  function position(x) {
    if (x < SEUIL_CASINO) terminer()
  }

  const repliques = conversation ? repliquesDe(conversation.id) : null
  const replique = repliques ? repliques[conversation.i] : ''
  const nomCible = cible && cible !== 'porte' && cible !== 'casino' ? nomDe(cible) : null
  const titre = phase === 'quai' ? 'arrivee.quai' : tunnel ? 'arrivee.tunnel' : 'arrivee.wagon'
  const aide =
    phase === 'quai'
      ? 'arrivee.quaiAide'
      : retour
        ? 'arrivee.retourAide'
        : debout
          ? 'arrivee.trainAide'
          : 'arrivee.assisAide'
  function libelleBulle() {
    if (cible === 'porte') return t('arrivee.monter')
    if (cible === 'casino') return t('arrivee.entrerCasino')
    if (cible.startsWith('expo-')) return t('arrivee.lire', { nom: nomCible })
    return t('arrivee.parler', { nom: nomCible })
  }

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
              <Quai onCible={setCible} bloque={fondu} />
            ) : (
              <Interieur
                entree={retour ? DEPART_MUSEE : DEPART_WAGON}
                debut={debutWagon}
                depart={depart}
                tunnel={tunnel}
                assis={!retour}
                onDebout={() => setDebout(true)}
                onCible={setCible}
                onPosition={position}
                bloque={fondu}
                t={t}
                langue={langue}
              />
            )}
          </Canvas>
        </div>

        <header className="arrivee-entete">
          <h2 id="arrivee-titre">
            <span aria-hidden="true">{phase === 'quai' ? '🚉' : tunnel ? '🌑' : '🚆'}</span>{' '}
            {t(titre)}
          </h2>
          <p>{t(aide)}</p>
          {phase === 'quai' && (
            <button type="button" className="btn btn-secondary btn-small" onClick={embarquer}>
              <span aria-hidden="true">🚪</span> {t('arrivee.directement')}
            </button>
          )}
        </header>

        <button type="button" className="btn btn-small arrivee-passer" onClick={terminer}>
          {retour ? t('arrivee.entrerCasino') : t('arrivee.passer')}{' '}
          <span aria-hidden="true">⏭</span>
        </button>

        <span className="casino-viseur" aria-hidden="true" />

        {/* Ce qu'on vise, annoncé : la 3D elle-même est aria-hidden. */}
        <div className="arrivee-bulle" aria-live="polite">
          {!fondu && cible && conversation?.id !== cible && (
            <button type="button" className="btn btn-small" onClick={interagir}>
              {libelleBulle()} <kbd>F</kbd>
            </button>
          )}
        </div>

        <div className="arrivee-conversation" aria-live="polite">
          {conversation && (
            <>
              <p className="arrivee-nom">{nomDe(conversation.id)}</p>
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

        <p className="arrivee-touches">
          {t('arrivee.touches')}
          <br />
          <span className="hint">{t('arrivee.cliquer')}</span>
        </p>

        <div className={`arrivee-fondu${fondu ? ' actif' : ''}`} aria-hidden="true" />
      </div>
    </dialog>
  )
}
