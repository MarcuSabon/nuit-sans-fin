// Casse-site : brisez les plaques du musée pour faire réapparaître un souvenir.
//  - Le souvenir caché est choisi par l'IA (inventions jamais vues privilégiées).
//  - Trois murs aux dispositions différentes, joués l'un après l'autre.
//  - Plaques renforcées (2 coups), plaques explosives (réaction en chaîne),
//    soleil (la balle) qui accélère à chaque plaque cassée.
//  - Capsules de bonus (raquette large, multi-balles, balle ralentie) et de malus
//    (raquette réduite).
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
  avancerCapsule,
  balleAuDepart,
  bornerRaquette,
  CAPSULE,
  CAPSULES,
  capsuleDe,
  compterCassees,
  estCassee,
  estFissuree,
  GAIN_MUR,
  HAUTEUR,
  LARGEUR,
  largeurRaquette,
  lireMur,
  multiplierBalles,
  murComplet,
  niveauSuivant,
  NOMBRE_NIVEAUX,
  plaquesDuNiveau,
  RALENTI,
  RAQUETTE,
  RAYON,
  sauvegarderMur,
  toucher,
  VIES,
  vitesse,
} from './mur'
import { jouerSon, lireSonsActifs, sauvegarderSonsActifs } from './sons'
import { TEXTES } from './textes'
import './jeu.css'

const PAS = 1 / 120
// Q est sur la position physique KeyA en AZERTY et KeyQ en QWERTY.
const DEPLACEMENTS = { ArrowLeft: -1, KeyA: -1, KeyQ: -1, ArrowRight: 1, KeyD: 1 }
const EFFETS_A_DUREE = ['large', 'lente', 'courte']
const sansEffet = () => ({ large: 0, lente: 0, courte: 0 })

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
  return { ...sauvegarde, invention: tirerInventions(1, decouvertes)[0] ?? null, degats: {} }
}

const facteurDe = ({ niveau, degats }) => vitesse(compterCassees(niveau, degats))
const formaterFacteur = (facteur, langue) =>
  facteur.toLocaleString(langue === 'en' ? 'en-GB' : 'fr-FR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
const effetsEnCours = (effets) => EFFETS_A_DUREE.filter((nom) => effets[nom] > 0)
const classeCapsule = (type) =>
  `casse-site-capsule casse-site-capsule--${CAPSULES[type].bonus ? 'bonus' : 'malus'}`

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
  const [sons, setSons] = useState(lireSonsActifs)
  const sonsActifs = useRef(sons)
  const [annonce, setAnnonce] = useState(null)
  const [effetsAffiches, setEffetsAffiches] = useState([])
  const effets = useRef(sansEffet())
  const capsules = useRef([])
  const numeroCapsule = useRef(0)
  const terrain = useRef(null)
  const touches = useRef(new Set())
  const centre = LARGEUR / 2
  const raquette = useRef(centre)
  const depart = balleAuDepart(centre, facteurDe(mur))
  const balles = useRef([depart])
  const [position, setPosition] = useState({
    balles: [{ x: depart.x, y: depart.y }],
    raquette: centre,
    largeur: RAQUETTE.largeur,
    capsules: [],
  })

  const plaques = plaquesDuNiveau(mur.niveau)
  const invention = getInvention(mur.invention)
  const nombreCassees = compterCassees(mur.niveau, mur.degats)
  const victoire = murComplet(mur.niveau, mur.degats)

  const son = useCallback((nom) => {
    if (sonsActifs.current) jouerSon(nom)
  }, [])

  const actualiserPosition = useCallback(() => {
    setPosition({
      balles: balles.current.map(({ x, y }) => ({ x, y })),
      raquette: raquette.current,
      largeur: largeurRaquette(effets.current),
      capsules: capsules.current.map(({ cle, type, x, y }) => ({ cle, type, x, y })),
    })
  }, [])

  // N'actualise l'affichage des effets que s'ils changent (pas à chaque image).
  const actualiserEffets = useCallback(() => {
    const suivants = effetsEnCours(effets.current)
    setEffetsAffiches((courants) => (courants.join() === suivants.join() ? courants : suivants))
  }, [])

  const viderCapsulesEtEffets = useCallback(() => {
    capsules.current = []
    effets.current = sansEffet()
    actualiserEffets()
  }, [actualiserEffets])

  const changerMur = useCallback((suivant) => {
    murCourant.current = suivant
    sauvegarderMur(suivant)
    setMur(suivant)
  }, [])

  // Un coup sur une plaque. Renvoie true si le mur est entièrement cassé.
  const frapper = useCallback(
    (id) => {
      const avant = murCourant.current
      const { degats, cassees, explosions } = toucher(avant.niveau, avant.degats, id)
      if (degats === avant.degats) return false
      changerMur({ ...avant, degats })

      if (!mouvementReduit) {
        const nouveaux = cassees.map((plaque) => ({ cle: numeroEclat.current++, plaque }))
        setEclats((courants) => [...courants, ...nouveaux])
      }
      // Les capsules ne tombent qu'en temps réel : en tour par tour, rien à attraper.
      if (!tourParTour) {
        for (const plaque of cassees) {
          if (plaque.capsule) {
            capsules.current.push({ cle: numeroCapsule.current++, ...capsuleDe(plaque) })
          }
        }
      }

      const gagne = murComplet(avant.niveau, degats)
      const bruit = explosions ? 'explosion' : cassees.length ? 'plaque' : 'fissure'
      son(gagne ? 'victoire' : bruit)
      if (gagne) {
        gagnerJetons(GAIN_MUR)
        if (avant.invention) enregistrer(avant.invention, 'reussi')
      }
      return gagne
    },
    [changerMur, mouvementReduit, tourParTour, son, gagnerJetons, enregistrer],
  )

  const deplacer = useCallback((x, surRaquette) => {
    raquette.current = bornerRaquette(x, largeurRaquette(effets.current))
    if (surRaquette) {
      balles.current = [balleAuDepart(raquette.current, facteurDe(murCourant.current))]
    }
  }, [])

  const attraper = useCallback(
    (type) => {
      if (type === 'multi') {
        balles.current = multiplierBalles(balles.current)
      } else {
        effets.current[type] = CAPSULES[type].duree
        if (type === 'large') effets.current.courte = 0
        if (type === 'courte') effets.current.large = 0
      }
      son(CAPSULES[type].bonus ? 'bonus' : 'malus')
      setAnnonce(type)
      actualiserEffets()
    },
    [son, actualiserEffets],
  )

  useEffect(() => {
    if (phase !== 'jeu' || victoire || tourParTour) return

    let image
    let precedente
    let reste = 0

    function avancer() {
      // Effets à durée : ils s'épuisent en temps de jeu (pas pendant la pause).
      const avantEffets = effetsEnCours(effets.current).length
      for (const nom of EFFETS_A_DUREE) {
        effets.current[nom] = Math.max(0, effets.current[nom] - PAS)
      }
      if (effetsEnCours(effets.current).length < avantEffets) {
        setAnnonce(null)
        actualiserEffets()
      }

      const largeur = largeurRaquette(effets.current)
      const direction = Math.sign(
        [...touches.current].reduce((somme, code) => somme + DEPLACEMENTS[code], 0),
      )
      deplacer(raquette.current + direction * 360 * PAS, false)

      const pasBalle = effets.current.lente > 0 ? PAS * RALENTI : PAS
      for (const balle of balles.current) {
        const courant = murCourant.current
        const resultat = avancerBalle(
          balle,
          pasBalle,
          raquette.current,
          plaquesDuNiveau(courant.niveau),
          (id) => !estCassee(courant.niveau, courant.degats, id),
          { facteur: facteurDe(courant), largeur },
        )
        if (resultat.raquette) son('raquette')
        if (resultat.plaque && frapper(resultat.plaque)) return 'victoire'
      }
      balles.current = balles.current.filter((balle) => balle.y - RAYON <= HAUTEUR)

      capsules.current = capsules.current.filter((capsule) => {
        const sort = avancerCapsule(capsule, PAS, raquette.current, largeur)
        if (sort === 'attrapee') attraper(capsule.type)
        return !sort
      })

      return balles.current.length ? null : 'perdue'
    }

    function jouer(maintenant) {
      reste += Math.min((maintenant - (precedente ?? maintenant)) / 1000, 0.05)
      precedente = maintenant
      while (reste >= PAS) {
        reste -= PAS
        const issue = avancer()
        if (issue === 'victoire') {
          viderCapsulesEtEffets()
          setPhase('attente')
          return
        }
        if (issue === 'perdue') {
          son('perte')
          viderCapsulesEtEffets()
          setAnnonce(null)
          setVies((courantes) => courantes - 1)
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
  }, [
    phase,
    victoire,
    tourParTour,
    deplacer,
    frapper,
    attraper,
    son,
    actualiserPosition,
    actualiserEffets,
    viderCapsulesEtEffets,
  ])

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

  function recommencer(idInvention, niveau = mur.niveau) {
    touches.current.clear()
    changerMur({ invention: idInvention, niveau, degats: {} })
    viderCapsulesEtEffets()
    setAnnonce(null)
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

  // Mur suivant : nouvelle disposition, et l'IA choisit un autre souvenir que celui révélé.
  function nouveauMur() {
    const suivante = tirerInventions(2, decouvertes).find((id) => id !== mur.invention)
    recommencer(suivante ?? mur.invention, niveauSuivant(mur.niveau))
  }

  function basculerSons() {
    const suivant = !sons
    sonsActifs.current = suivant
    sauvegarderSonsActifs(suivant)
    setSons(suivant)
    if (suivant) jouerSon('bonus')
  }

  const restantes = plaques.filter(({ id }) => !estCassee(mur.niveau, mur.degats, id))
  const cibleActuelle = restantes.some(({ id }) => id === cible) ? cible : (restantes[0]?.id ?? '')
  const facteur = facteurDe(mur)
  const categorie = invention ? nomCategorie(invention.categorie) : null
  const fiche = invention ? traduire(invention) : null
  const commande = {
    jeu: 'pause',
    pause: 'reprendre',
    attente: vies ? 'lancer' : 'rejouer',
  }
  const etat = [
    t('niveau', { n: mur.niveau + 1, total: NOMBRE_NIVEAUX, nom: t(`nomNiveau${mur.niveau}`) }),
    t('progression', { n: nombreCassees, total: plaques.length, score: nombreCassees * 100 }),
  ]
  if (!tourParTour) etat.push(t('vies', { n: vies }))
  if (victoire) etat.push(t('victoire', { gain: GAIN_MUR }))
  else if (!tourParTour) {
    etat.push(t('vitesse', { facteur: formaterFacteur(facteur, langue) }))
    if (annonce) etat.push(t(`capsule_${annonce}`))
    if (effetsAffiches.length) {
      const liste = effetsAffiches.map((nom) => t(`effet_${nom}`)).join(', ')
      etat.push(t('effets', { liste }))
    }
    if (!vies) etat.push(t('defaite'))
    else if (phase === 'pause') etat.push(t('enPause'))
  }

  const libelleSons = t(sons ? 'sonsActifs' : 'sonsCoupes')

  function classePlaque(plaque) {
    const classes = ['casse-site-plaque', `casse-site-plaque--${plaque.type}`]
    if (estFissuree(mur.niveau, mur.degats, plaque.id)) classes.push('casse-site-plaque--fissuree')
    return classes.join(' ')
  }

  function libelleOption({ id, ligne, colonne, type }) {
    const details = []
    if (type !== 'simple') details.push(t(type))
    if (estFissuree(mur.niveau, mur.degats, id)) details.push(t('fissuree'))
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
        {!tourParTour && ` ${t('reglesCapsules')}`}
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
            {position.capsules.map(({ cle, type, x, y }) => (
              <div
                className={classeCapsule(type)}
                key={cle}
                style={cadrer(
                  x - CAPSULE.largeur / 2,
                  y - CAPSULE.hauteur / 2,
                  CAPSULE.largeur,
                  CAPSULE.hauteur,
                )}
                aria-hidden="true"
              >
                {CAPSULES[type].symbole}
              </div>
            ))}
            {position.balles.map(({ x, y }, index) => (
              <div
                className="casse-site-balle"
                key={index}
                style={cadrer(x - RAYON, y - RAYON, 2 * RAYON, 2 * RAYON)}
                aria-hidden="true"
              />
            ))}
            <div
              className="casse-site-raquette"
              style={cadrer(
                position.raquette - position.largeur / 2,
                RAQUETTE.y,
                position.largeur,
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
        <button type="button" className="btn btn-secondary" onClick={basculerSons}>
          <span aria-hidden="true">{sons ? '🔊' : '🔇'}</span> {libelleSons}
        </button>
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
