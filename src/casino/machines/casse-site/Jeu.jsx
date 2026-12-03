import { useCallback, useEffect, useRef, useState } from 'react'
import { usePrefereMoinsDeMouvement } from '../../../hooks/usePrefereMoinsDeMouvement'
import {
  avancerBalle,
  balleAuDepart,
  bornerRaquette,
  HAUTEUR,
  LARGEUR,
  lirePlaquesCassees,
  PLAQUES,
  RAQUETTE,
  RAYON,
  sauvegarderPlaquesCassees,
  VIES,
} from './mur'
import './jeu.css'

const PAS = 1 / 120
const DEPLACEMENTS = { ArrowLeft: -1, KeyQ: -1, ArrowRight: 1, KeyD: 1 }

function cadrer(x, y, largeur, hauteur) {
  return {
    left: `${(x / LARGEUR) * 100}%`,
    top: `${(y / HAUTEUR) * 100}%`,
    width: `${(largeur / LARGEUR) * 100}%`,
    height: `${(hauteur / HAUTEUR) * 100}%`,
  }
}

export default function Jeu() {
  const [cassees, setCassees] = useState(lirePlaquesCassees)
  const plaquesCassees = useRef(cassees)
  const [phase, setPhase] = useState('attente')
  const [vies, setVies] = useState(VIES)
  const mouvementReduit = usePrefereMoinsDeMouvement()
  const [modeChoisi, setModeChoisi] = useState(null)
  const tourParTour = modeChoisi ?? mouvementReduit
  const [cible, setCible] = useState('')
  const [cookieDisponible, setCookieDisponible] = useState(true)
  const terrain = useRef(null)
  const touches = useRef(new Set())
  const centre = LARGEUR / 2
  const depart = balleAuDepart(centre)
  const raquette = useRef(centre)
  const balle = useRef(depart)
  const [position, setPosition] = useState({
    x: depart.x,
    y: depart.y,
    raquette: centre,
  })
  const victoire = cassees.size === PLAQUES.length

  const actualiserPosition = useCallback(() => {
    const { x, y } = balle.current
    setPosition({ x, y, raquette: raquette.current })
  }, [])

  const casser = useCallback((id) => {
    const suivantes = new Set([...plaquesCassees.current, ...lirePlaquesCassees(), id])
    plaquesCassees.current = suivantes
    setCookieDisponible(sauvegarderPlaquesCassees(suivantes))
    setCassees(suivantes)
    return suivantes.size === PLAQUES.length
  }, [])

  const deplacer = useCallback((x, surRaquette) => {
    raquette.current = bornerRaquette(x)
    if (surRaquette) balle.current = balleAuDepart(raquette.current)
  }, [])

  useEffect(() => {
    if (phase !== 'jeu' || victoire || tourParTour) return

    let image
    let precedente
    let reste = 0

    function jouer(maintenant) {
      reste += Math.min((maintenant - (precedente ?? maintenant)) / 1000, 0.05)
      precedente = maintenant
      while (reste >= PAS) {
        reste -= PAS
        const direction = Math.sign(
          [...touches.current].reduce((somme, code) => somme + DEPLACEMENTS[code], 0),
        )
        deplacer(raquette.current + direction * 360 * PAS, false)
        const id = avancerBalle(balle.current, PAS, raquette.current, plaquesCassees.current)
        if (id && casser(id)) {
          setPhase('attente')
          return
        }
        if (balle.current.y - RAYON > HAUTEUR) {
          setVies(vies - 1)
          setPhase('attente')
          balle.current = balleAuDepart(raquette.current)
          actualiserPosition()
          return
        }
      }
      actualiserPosition()
      image = requestAnimationFrame(jouer)
    }

    image = requestAnimationFrame(jouer)
    return () => cancelAnimationFrame(image)
  }, [phase, victoire, tourParTour, vies, deplacer, casser, actualiserPosition])

  function mettreEnPause() {
    touches.current.clear()
    setPhase((courante) => (courante === 'jeu' ? 'pause' : courante))
  }

  useEffect(() => {
    function suspendreSiMasque() {
      if (document.hidden) mettreEnPause()
    }
    document.addEventListener('visibilitychange', suspendreSiMasque)
    return () => document.removeEventListener('visibilitychange', suspendreSiMasque)
  }, [])

  function commander() {
    if (victoire) return
    if (phase === 'jeu') {
      mettreEnPause()
      return
    }
    if (!vies) setVies(VIES)
    terrain.current?.focus()
    setPhase('jeu')
  }

  function appuyer(event) {
    const { code } = event
    if (code === 'Space') {
      event.preventDefault()
      if (!event.repeat) commander()
    } else if (DEPLACEMENTS[code]) {
      event.preventDefault()
      if (phase === 'jeu') touches.current.add(code)
      else if (phase === 'attente') {
        deplacer(raquette.current + DEPLACEMENTS[code] * 16, true)
        actualiserPosition()
      }
    }
  }

  function pointer(event) {
    if (phase === 'pause' || victoire) return
    const { left, width } = event.currentTarget.getBoundingClientRect()
    deplacer(((event.clientX - left) / width) * LARGEUR, phase === 'attente')
    actualiserPosition()
  }

  function reinitialiser() {
    if (!window.confirm('Remettre toutes les plaques et effacer la progression de ce mur ?')) return
    mettreEnPause()
    const vide = new Set()
    plaquesCassees.current = vide
    setCassees(vide)
    setCookieDisponible(sauvegarderPlaquesCassees(vide))
    setVies(VIES)
    setPhase('attente')
    setCible('')
    deplacer(LARGEUR / 2, true)
    actualiserPosition()
  }

  const restantes = PLAQUES.filter(({ id }) => !cassees.has(id))
  const cibleActuelle = restantes.some(({ id }) => id === cible) ? cible : (restantes[0]?.id ?? '')
  const libellePlaques = cassees.size === 1 ? 'plaque cassée' : 'plaques cassées'
  const commande = {
    jeu: 'Pause',
    pause: 'Reprendre',
    attente: vies ? 'Lancer la balle' : 'Rejouer',
  }

  return (
    <div
      className="casse-site"
      onKeyDown={(event) => {
        if (event.code === 'Escape' && phase === 'jeu') {
          event.preventDefault()
          mettreEnPause()
        }
      }}
    >
      <p id="casse-site-commandes">
        {tourParTour
          ? 'Choisissez une plaque, puis brisez-la pour révéler un fragment du souvenir.'
          : 'Déplacez la raquette avec les flèches, les touches Q et D, la souris ou le doigt. Espace lance la balle. Échap met en pause.'}
      </p>
      <p role="status" className="casse-site-etat">
        {cassees.size} {libellePlaques} sur {PLAQUES.length} · Score {cassees.size * 100}
        {!tourParTour && ` · ${vies} ${vies === 1 ? 'vie' : 'vies'}`}
        {victoire && ' · Souvenir révélé !'}
        {!victoire &&
          !tourParTour &&
          !vies &&
          ' · Partie terminée. Rejouez pour poursuivre ce mur.'}
        {!victoire && !tourParTour && phase === 'pause' && ' · En pause'}
      </p>
      <div
        className="casse-site-terrain"
        ref={terrain}
        role="group"
        aria-label="Terrain de casse-briques"
        aria-describedby="casse-site-commandes"
        data-interactif={!tourParTour && !victoire}
        tabIndex={tourParTour || victoire ? undefined : 0}
        onKeyDown={tourParTour ? undefined : appuyer}
        onKeyUp={(event) => touches.current.delete(event.code)}
        onBlur={() => touches.current.clear()}
        onPointerDown={(event) => {
          if (tourParTour || victoire) return
          terrain.current.focus()
          if (event.pointerType !== 'mouse') event.currentTarget.setPointerCapture(event.pointerId)
          pointer(event)
        }}
        onPointerMove={tourParTour ? undefined : pointer}
      >
        <div className="casse-site-souvenir" aria-hidden="true" />
        {restantes.map((plaque) => (
          <div
            className="casse-site-plaque"
            key={plaque.id}
            style={cadrer(plaque.x, plaque.y, plaque.largeur, plaque.hauteur)}
            aria-hidden="true"
          />
        ))}
        {!tourParTour && !victoire && (
          <>
            <div
              className="casse-site-balle"
              style={cadrer(position.x - RAYON, position.y - RAYON, 2 * RAYON, 2 * RAYON)}
              aria-hidden="true"
            />
            <div
              className="casse-site-raquette"
              style={cadrer(
                position.raquette - RAQUETTE.largeur / 2,
                RAQUETTE.y,
                RAQUETTE.largeur,
                RAQUETTE.hauteur,
              )}
              aria-hidden="true"
            />
          </>
        )}
      </div>
      {victoire && (
        <div className="casse-site-fiche">
          <p>Souvenir du futur · Fiction</p>
          <h3>Le béton qui respire</h3>
          <p>
            Marseille, 2038. Un collectif fait pousser des micro-algues dans les façades pour
            rafraîchir les rues.
          </p>
        </div>
      )}
      <div className="casse-site-actions">
        {!victoire && !tourParTour && (
          <button type="button" className="btn" onClick={commander}>
            {commande[phase]}
          </button>
        )}
        {!victoire && (
          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={tourParTour}
            onClick={() => {
              mettreEnPause()
              setModeChoisi(!tourParTour)
            }}
          >
            Mode tour par tour
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={reinitialiser}
          disabled={!cassees.size}
        >
          Réinitialiser le mur
        </button>
      </div>
      {tourParTour && !victoire && (
        <div className="casse-site-actions">
          <label htmlFor="casse-site-cible">Plaque à briser</label>
          <select
            id="casse-site-cible"
            value={cibleActuelle}
            onChange={(event) => setCible(event.target.value)}
          >
            {restantes.map(({ id, libelle }) => (
              <option key={id} value={id}>
                {libelle}
              </option>
            ))}
          </select>
          <button type="button" className="btn" onClick={() => casser(cibleActuelle)}>
            Briser la plaque
          </button>
        </div>
      )}
      <p role="status">
        {cookieDisponible
          ? 'Les plaques cassées sont conservées dans ce navigateur.'
          : 'La progression ne peut pas être sauvegardée. Vérifiez que le navigateur accepte les cookies.'}
      </p>
    </div>
  )
}
