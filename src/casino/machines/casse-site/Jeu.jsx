import { useCallback, useEffect, useRef, useState } from 'react'
import { usePrefereMoinsDeMouvement } from '../../../hooks/usePrefereMoinsDeMouvement'
import { useTraduction } from '../../../i18n/useTraduction'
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
import { TEXTES } from './textes'
import './jeu.css'

const PAS = 1 / 120
// Q est sur la position physique KeyA en AZERTY et KeyQ en QWERTY.
const DEPLACEMENTS = { ArrowLeft: -1, KeyA: -1, KeyQ: -1, ArrowRight: 1, KeyD: 1 }

function cadrer(x, y, largeur, hauteur) {
  return {
    left: `${(x / LARGEUR) * 100}%`,
    top: `${(y / HAUTEUR) * 100}%`,
    width: `${(largeur / LARGEUR) * 100}%`,
    height: `${(hauteur / HAUTEUR) * 100}%`,
  }
}

export default function Jeu() {
  const { t } = useTraduction(TEXTES)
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
    if (!window.confirm(t('confirmer'))) return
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
  const commande = {
    jeu: 'pause',
    pause: 'reprendre',
    attente: vies ? 'lancer' : 'rejouer',
  }
  const etat = [
    t('progression', { n: cassees.size, total: PLAQUES.length, score: cassees.size * 100 }),
  ]
  if (!tourParTour) etat.push(t('vies', { n: vies }))
  if (victoire) etat.push(t('victoire'))
  else if (!tourParTour && !vies) etat.push(t('defaite'))
  else if (!tourParTour && phase === 'pause') etat.push(t('enPause'))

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
      <p id="casse-site-commandes">{t(tourParTour ? 'commandesTour' : 'commandes')}</p>
      <p role="status" className="casse-site-etat">
        {etat.join(' · ')}
      </p>
      <div
        className="casse-site-terrain"
        ref={terrain}
        role="group"
        aria-label={t('terrain')}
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
          <p>{t('souvenir')}</p>
          <h3>{t('titreSouvenir')}</h3>
          <p>{t('resumeSouvenir')}</p>
        </div>
      )}
      <div className="casse-site-actions">
        {!victoire && !tourParTour && (
          <button type="button" className="btn" onClick={commander}>
            {t(commande[phase])}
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
            {t('tourParTour')}
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={reinitialiser}
          disabled={!cassees.size}
        >
          {t('reinitialiser')}
        </button>
      </div>
      {tourParTour && !victoire && (
        <div className="casse-site-actions">
          <label htmlFor="casse-site-cible">{t('cible')}</label>
          <select
            id="casse-site-cible"
            value={cibleActuelle}
            onChange={(event) => setCible(event.target.value)}
          >
            {restantes.map(({ id, ligne, colonne }) => (
              <option key={id} value={id}>
                {t('plaque', { ligne, colonne })}
              </option>
            ))}
          </select>
          <button type="button" className="btn" onClick={() => casser(cibleActuelle)}>
            {t('briser')}
          </button>
        </div>
      )}
      <p role="status">{t(cookieDisponible ? 'sauvegardee' : 'cookieBloque')}</p>
    </div>
  )
}
