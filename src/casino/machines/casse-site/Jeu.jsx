// Casse-site : brisez les plaques du musée pour faire réapparaître un souvenir.
//  - Le souvenir caché est choisi par l'IA (inventions jamais vues privilégiées).
//  - Plaques renforcées (2 coups), plaques explosives (fissurent leurs voisines),
//    balle qui accélère à chaque plaque cassée.
//  - Mur complet : +GAIN_MUR jetons et le souvenir est enregistré dans la progression.
import { useCallback, useEffect, useRef, useState } from 'react'
import { getInvention } from '../../../data/inventions'
import { usePrefereMoinsDeMouvement } from '../../../hooks/usePrefereMoinsDeMouvement'
import { useProgression } from '../../../hooks/useProgression'
import { expliquerSelection, tirerInventions } from '../../../ia'
import { useContenus } from '../../../i18n/contenus'
import { useTraduction } from '../../../i18n/useTraduction'
import {
  avancerBalle,
  balleAuDepart,
  bornerRaquette,
  compterCassees,
  estCassee,
  estFissuree,
  GAIN_MUR,
  HAUTEUR,
  LARGEUR,
  lireMur,
  PLAQUES,
  RAQUETTE,
  RAYON,
  sauvegarderMur,
  toucher,
  VIES,
  vitesse,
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

// Reprend le mur sauvegardé, ou en commence un nouveau avec un souvenir choisi par l'IA.
function chargerMur(decouvertes) {
  const sauvegarde = lireMur()
  if (getInvention(sauvegarde.invention)) return sauvegarde
  return { invention: tirerInventions(1, decouvertes)[0] ?? null, degats: {} }
}

const facteurDe = (degats) => vitesse(compterCassees(degats))
const formaterFacteur = (facteur, langue) =>
  facteur.toLocaleString(langue === 'en' ? 'en-GB' : 'fr-FR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })

export default function Jeu() {
  const { langue, t } = useTraduction(TEXTES)
  const { invention: traduire, categorie: nomCategorie } = useContenus()
  const { decouvertes, gagnerJetons, enregistrer } = useProgression()
  const [mur, setMur] = useState(() => chargerMur(decouvertes))
  const murCourant = useRef(mur)
  const [phase, setPhase] = useState('attente')
  const [vies, setVies] = useState(VIES)
  const mouvementReduit = usePrefereMoinsDeMouvement()
  const [modeChoisi, setModeChoisi] = useState(null)
  const tourParTour = modeChoisi ?? mouvementReduit
  const [cible, setCible] = useState('')
  const [eclats, setEclats] = useState([])
  const numeroEclat = useRef(0)
  const terrain = useRef(null)
  const touches = useRef(new Set())
  const centre = LARGEUR / 2
  const depart = balleAuDepart(centre, facteurDe(mur.degats))
  const raquette = useRef(centre)
  const balle = useRef(depart)
  const [position, setPosition] = useState({
    x: depart.x,
    y: depart.y,
    raquette: centre,
  })

  const invention = getInvention(mur.invention)
  const nombreCassees = compterCassees(mur.degats)
  const victoire = nombreCassees === PLAQUES.length

  const actualiserPosition = useCallback(() => {
    const { x, y } = balle.current
    setPosition({ x, y, raquette: raquette.current })
  }, [])

  const changerMur = useCallback((suivant) => {
    murCourant.current = suivant
    sauvegarderMur(suivant)
    setMur(suivant)
  }, [])

  // Un coup sur une plaque. Renvoie true si le mur est entièrement cassé.
  const frapper = useCallback(
    (id) => {
      const avant = murCourant.current
      const degats = toucher(avant.degats, id)
      if (degats === avant.degats) return false
      changerMur({ ...avant, degats })

      if (!mouvementReduit) {
        const nouveaux = PLAQUES.filter(
          (plaque) => !estCassee(avant.degats, plaque.id) && estCassee(degats, plaque.id),
        ).map((plaque) => ({ cle: numeroEclat.current++, plaque }))
        setEclats((courants) => [...courants, ...nouveaux])
      }

      const gagne = compterCassees(degats) === PLAQUES.length
      if (gagne) {
        gagnerJetons(GAIN_MUR)
        if (avant.invention) enregistrer(avant.invention, 'reussi')
      }
      return gagne
    },
    [changerMur, mouvementReduit, gagnerJetons, enregistrer],
  )

  const deplacer = useCallback((x, surRaquette) => {
    raquette.current = bornerRaquette(x)
    if (surRaquette) {
      balle.current = balleAuDepart(raquette.current, facteurDe(murCourant.current.degats))
    }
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
        const { degats } = murCourant.current
        const id = avancerBalle(balle.current, PAS, raquette.current, degats, facteurDe(degats))
        if (id && frapper(id)) {
          setPhase('attente')
          return
        }
        if (balle.current.y - RAYON > HAUTEUR) {
          setVies(vies - 1)
          setPhase('attente')
          deplacer(raquette.current, true)
          actualiserPosition()
          return
        }
      }
      actualiserPosition()
      image = requestAnimationFrame(jouer)
    }

    image = requestAnimationFrame(jouer)
    return () => cancelAnimationFrame(image)
  }, [phase, victoire, tourParTour, vies, deplacer, frapper, actualiserPosition])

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

  function recommencer(idInvention) {
    touches.current.clear()
    changerMur({ invention: idInvention, degats: {} })
    setVies(VIES)
    setPhase('attente')
    setCible('')
    setEclats([])
    deplacer(centre, true)
    actualiserPosition()
  }

  function reinitialiser() {
    if (!window.confirm(t('confirmer'))) return
    recommencer(mur.invention)
  }

  // Nouveau mur : l'IA choisit un autre souvenir que celui qui vient d'être révélé.
  function nouveauMur() {
    const suivante = tirerInventions(2, decouvertes).find((id) => id !== mur.invention)
    recommencer(suivante ?? mur.invention)
  }

  const restantes = PLAQUES.filter(({ id }) => !estCassee(mur.degats, id))
  const cibleActuelle = restantes.some(({ id }) => id === cible) ? cible : (restantes[0]?.id ?? '')
  const facteur = facteurDe(mur.degats)
  const categorie = invention ? nomCategorie(invention.categorie) : null
  const fiche = invention ? traduire(invention) : null
  const commande = {
    jeu: 'pause',
    pause: 'reprendre',
    attente: vies ? 'lancer' : 'rejouer',
  }
  const etat = [
    t('progression', { n: nombreCassees, total: PLAQUES.length, score: nombreCassees * 100 }),
  ]
  if (!tourParTour) etat.push(t('vies', { n: vies }))
  if (victoire) etat.push(t('victoire', { gain: GAIN_MUR }))
  else if (!tourParTour) {
    etat.push(t('vitesse', { facteur: formaterFacteur(facteur, langue) }))
    if (!vies) etat.push(t('defaite'))
    else if (phase === 'pause') etat.push(t('enPause'))
  }

  function classePlaque(plaque) {
    const classes = ['casse-site-plaque', `casse-site-plaque--${plaque.type}`]
    if (estFissuree(mur.degats, plaque.id)) classes.push('casse-site-plaque--fissuree')
    return classes.join(' ')
  }

  function libelleOption({ id, ligne, colonne, type }) {
    const details = []
    if (type !== 'simple') details.push(t(type))
    if (estFissuree(mur.degats, id)) details.push(t('fissuree'))
    const libelle = t('plaque', { ligne: ligne + 1, colonne: colonne + 1 })
    return details.length ? `${libelle} (${details.join(', ')})` : libelle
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
        {t(tourParTour ? 'commandesTour' : 'commandes')} {t('regles')}
      </p>
      {categorie && !victoire && (
        <p className="casse-site-indice">
          {t('indice', { categorie: categorie.texte })}
          <small>{expliquerSelection(langue)}</small>
        </p>
      )}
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
            className={classePlaque(plaque)}
            key={plaque.id}
            style={cadrer(plaque.x, plaque.y, plaque.largeur, plaque.hauteur)}
            aria-hidden="true"
          />
        ))}
        {eclats.map(({ cle, plaque }) => (
          <div
            className="casse-site-eclat"
            key={cle}
            style={cadrer(plaque.x, plaque.y, plaque.largeur, plaque.hauteur)}
            aria-hidden="true"
            onAnimationEnd={() =>
              setEclats((courants) => courants.filter((eclat) => eclat.cle !== cle))
            }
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
      {victoire && fiche && (
        <div className="casse-site-fiche">
          <p>
            {invention.fiction ? t('fiction') : t('reelle', { categorie: categorie?.texte ?? '' })}
          </p>
          <h3 lang={fiche.nom.lang}>{fiche.nom.texte}</h3>
          <p>
            <span lang={fiche.lieu.lang}>{fiche.lieu.texte}</span>, {fiche.annee}.{' '}
            <span lang={fiche.resume.lang}>{fiche.resume.texte}</span>
          </p>
          {invention.source && (
            <p>
              <a href={invention.source} target="_blank" rel="noreferrer">
                {t('source')}
              </a>
            </p>
          )}
        </div>
      )}
      <div className="casse-site-actions">
        {!victoire && !tourParTour && (
          <button type="button" className="btn" onClick={commander}>
            {t(commande[phase])}
          </button>
        )}
        {victoire && (
          <button type="button" className="btn" onClick={nouveauMur}>
            {t('nouveauMur')}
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
          disabled={!Object.keys(mur.degats).length}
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
            {restantes.map((plaque) => (
              <option key={plaque.id} value={plaque.id}>
                {libelleOption(plaque)}
              </option>
            ))}
          </select>
          <button type="button" className="btn" onClick={() => frapper(cibleActuelle)}>
            {t('briser')}
          </button>
        </div>
      )}
      <p>{t('sauvegardee')}</p>
    </div>
  )
}
