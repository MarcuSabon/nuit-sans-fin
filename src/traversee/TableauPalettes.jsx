// Tableau d'affichage de gare à palettes, joué au passage de la frontière (HTML et CSS, pas
// de 3D). C'est LUI qui change la langue de l'interface :
//  - aller (vers l'anglais) : grand tableau plein écran ; les mots français basculent lettre
//    par lettre vers l'anglais, puis le tableau s'ouvre en deux comme des portes de wagon,
//    sur le casino. 6 s au plus ;
//  - retour (vers le français) : petit tableau dans un coin, moins de 3 s, sans couvrir le
//    casino.
// Bouton « Passer » et Échap à tout moment. Mouvement réduit : simple fondu, mots déjà
// traduits. Son des palettes coupé par défaut (bouton visible pour l'activer).
// Le tableau est aria-hidden : les lecteurs d'écran entendent UNE annonce, bilingue.
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePrefereMoinsDeMouvement } from '../hooks/usePrefereMoinsDeMouvement'
import { changerLangue } from '../i18n/langue'
import { useTraduction } from '../i18n/useTraduction'
import { occuper } from './aleatoires'
import { useEcran } from './ecran'
import { palettesTraitees, useTraversee } from './moteur'
import { arreterClacs, basculerSonPalettes, jouerClacs, useSonPalettes } from './sonPalettes'
import { TEXTES_TRAVERSEE } from './textes'

// Lignes [avant, après] de chaque tableau.
const LIGNES = {
  en: [
    ['BIENVENUE', 'WELCOME'],
    ['DÉPART', 'DEPARTURE'],
    ['VOIE 1', 'PLATFORM 1'],
    ['BONNE ROUTE', 'SAFE TRAVELS'],
    ['CASINO DES INVENTIONS', 'CASINO OF INVENTIONS'],
  ],
  fr: [
    ['WELCOME BACK', 'BON RETOUR'],
    ['TO FRANCE', 'EN FRANCE'],
  ],
}

// Rythme (ms) : attente avant la bascule, décalage par colonne et par ligne, durée d'une
// palette, pause une fois tout traduit, sortie (portes ou fondu).
const RYTHMES = {
  en: { avant: 700, colonne: 45, ligne: 110, palette: 300, apres: 1100, sortie: 900 },
  fr: { avant: 250, colonne: 45, ligne: 120, palette: 300, apres: 450, sortie: 400 },
}
// Mouvement réduit : les mots traduits s'affichent aussitôt, puis le tableau s'efface.
const FIXE = { en: 1900, fr: 1600 }
const FONDU = 400

const ESPACE = ' '

/** Cases du tableau : [{ ligne, colonne, avant, apres, delai (ms) | null si identiques }]. */
function preparer(vers) {
  const lignes = LIGNES[vers]
  const largeur = Math.max(...lignes.flat().map((m) => m.length))
  const { colonne, ligne } = RYTHMES[vers]
  const cases = lignes.map(([a, b], i) => {
    const avant = a.padEnd(largeur, ESPACE)
    const apres = b.padEnd(largeur, ESPACE)
    return [...avant].map((lettre, j) => ({
      cle: `${i}-${j}`,
      avant: lettre === ' ' ? ESPACE : lettre,
      apres: apres[j] === ' ' ? ESPACE : apres[j],
      delai: lettre === apres[j] ? null : j * colonne + i * ligne,
    }))
  })
  const dernier = Math.max(0, ...cases.flat().map((c) => c.delai ?? 0))
  return { cases, largeur, duree: dernier + RYTHMES[vers].palette }
}

export default function TableauPalettes() {
  const { palettes } = useTraversee()
  // Demande du moteur (frontière) ou de l'arrivée en navette, pas encore jouée. Une demande
  // périmée (page rouverte bien après) est réglée par le moteur, sans tableau.
  const enCours = palettes && !palettes.traite ? palettes : null
  const [annonce, setAnnonce] = useState(null) // { vers, n } : annonce lue
  const ecran = useEcran()

  // Pas de surprise de la traversée pendant le tableau.
  useEffect(() => {
    occuper('palettes', Boolean(enCours))
    return () => occuper('palettes', false)
  }, [enCours])

  const quandBascule = useCallback(() => {
    if (!enCours) return
    changerLangue(enCours.vers)
    setAnnonce({ vers: enCours.vers, n: enCours.n })
  }, [enCours])

  const quandFin = useCallback(() => {
    if (enCours) changerLangue(enCours.vers)
    palettesTraitees()
  }, [enCours])

  // Si un dialog modal est ouvert (jeu, tableau de bord), le tableau va dedans : sinon il
  // serait caché et inerte.
  // Un dialog fermé ou retiré entre-temps ne compte plus.
  const cible = ecran.modal?.isConnected && ecran.modal.open ? ecran.modal : document.body
  const zoneLive = (
    <div className="visually-hidden" aria-live="polite">
      {annonce && <AnnonceFrontiere key={annonce.n} vers={annonce.vers} />}
    </div>
  )

  return (
    <>
      {createPortal(zoneLive, document.body)}
      {cible !== document.body && createPortal(zoneLive, cible)}
      {enCours &&
        createPortal(
          <Animation
            key={enCours.n}
            vers={enCours.vers}
            fondu={Boolean(enCours.fondu)}
            onBascule={quandBascule}
            onFin={quandFin}
          />,
          cible,
        )}
    </>
  )
}

// Une seule annonce, dans les deux langues (chacune prononcée avec le bon accent).
function AnnonceFrontiere({ vers }) {
  const { t } = useTraduction(TEXTES_TRAVERSEE)
  return (
    <p>
      <span lang="fr">{t(`palettes.annonce.fr.${vers}`)}</span>{' '}
      <span lang="en">{t(`palettes.annonce.en.${vers}`)}</span>
    </p>
  )
}

function Animation({ vers, fondu, onBascule, onFin }) {
  const { t } = useTraduction(TEXTES_TRAVERSEE)
  // Mouvement réduit, ou arrivée sans 3D : simple fondu, mots déjà traduits.
  const reduit = usePrefereMoinsDeMouvement() || fondu
  const son = useSonPalettes()
  const grand = vers === 'en'
  const [{ cases, largeur, duree }] = useState(() => preparer(vers))
  const [phase, setPhase] = useState(reduit ? 'fixe' : 'avant') // avant | bascule | sortie
  const [sortie, setSortie] = useState(false)
  const fini = useRef(false)
  const rappels = useRef({ onBascule, onFin })
  useEffect(() => {
    rappels.current = { onBascule, onFin }
  })

  const terminer = useCallback(() => {
    if (fini.current) return
    fini.current = true
    arreterClacs()
    rappels.current.onFin()
  }, [])

  // Déroulé : avant → bascule (la langue change) → pause → sortie (portes ou fondu) → fin.
  useEffect(() => {
    const minuteries = []
    const plus = (ms, f) => minuteries.push(setTimeout(f, ms))
    if (reduit) {
      rappels.current.onBascule()
      plus(FIXE[vers], () => setSortie(true))
      plus(FIXE[vers] + FONDU, terminer)
    } else {
      const r = RYTHMES[vers]
      plus(r.avant, () => {
        setPhase('bascule')
        rappels.current.onBascule()
        jouerClacs(
          cases
            .flat()
            .filter((c) => c.delai !== null)
            .map((c) => c.delai / 1000),
        )
      })
      const finBascule = r.avant + duree + r.apres
      plus(finBascule, () => setSortie(true))
      plus(finBascule + r.sortie, terminer)
    }
    return () => minuteries.forEach(clearTimeout)
  }, [reduit, vers, cases, duree, terminer])

  // Échap passe le tableau (avant le <dialog> qui serait dessous).
  useEffect(() => {
    const quandTouche = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      terminer()
    }
    window.addEventListener('keydown', quandTouche, true)
    return () => window.removeEventListener('keydown', quandTouche, true)
  }, [terminer])

  const montrees = phase === 'fixe' ? 'apres' : phase === 'avant' ? 'avant' : 'bascule'
  const tableau = (
    <div className="palettes-tableau" style={{ '--colonnes': largeur }}>
      <p className="palettes-entete">
        <span>🇫🇷</span> COQUELLES · FOLKESTONE <span>🇬🇧</span>
      </p>
      {cases.map((ligne, i) => (
        <div key={i} className="palettes-ligne">
          {ligne.map((c) => (
            <Palette key={c.cle} c={c} montrees={montrees} />
          ))}
        </div>
      ))}
    </div>
  )

  const classes = [
    'palettes',
    grand ? 'palettes-grand' : 'palettes-court',
    reduit ? 'palettes-reduit' : '',
    sortie ? 'palettes-sortie' : '',
  ].join(' ')

  return (
    <div className={classes}>
      {grand && !reduit ? (
        // Deux copies du tableau, chacune coupée en deux : les portes du wagon.
        <div className="palettes-portes" aria-hidden="true">
          <div className="palettes-porte palettes-porte-gauche">{tableau}</div>
          <div className="palettes-porte palettes-porte-droite">{tableau}</div>
        </div>
      ) : (
        <div className="palettes-seul" aria-hidden="true">
          {tableau}
        </div>
      )}
      <div className="palettes-commandes">
        {grand && (
          <button
            type="button"
            className="btn btn-secondary btn-small"
            aria-pressed={son}
            onClick={basculerSonPalettes}
          >
            <span aria-hidden="true">{son ? '🔊' : '🔇'}</span> {t('palettes.son')}
          </button>
        )}
        <button type="button" className="btn btn-small" onClick={terminer}>
          {t('palettes.passer')} <span aria-hidden="true">⏭</span>
        </button>
      </div>
    </div>
  )
}

// Une case : deux moitiés fixes et deux volets qui tournent (rotateX), comme une vraie palette.
function Palette({ c, montrees }) {
  if (montrees !== 'bascule' || c.delai === null) {
    const lettre = montrees === 'avant' ? c.avant : c.apres
    return (
      <span className="palette">
        <span className="pm pm-haut">
          <span>{lettre}</span>
        </span>
        <span className="pm pm-bas">
          <span>{lettre}</span>
        </span>
      </span>
    )
  }
  return (
    <span className="palette palette-bascule" style={{ '--d': `${c.delai}ms` }}>
      <span className="pm pm-haut">
        <span>{c.apres}</span>
      </span>
      <span className="pm pm-bas">
        <span>{c.avant}</span>
      </span>
      <span className="pm pm-haut pm-volet-haut">
        <span>{c.avant}</span>
      </span>
      <span className="pm pm-bas pm-volet-bas">
        <span>{c.apres}</span>
      </span>
    </span>
  )
}
