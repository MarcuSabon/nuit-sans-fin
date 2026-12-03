// Moteur de la traversée : horloge, événements et effets (langue, tunnel, réseau, remous).
// L'état est gardé dans le navigateur : recharger la page reprend la traversée là où elle
// en était. Les composants utilisent le hook useTraversee().
//
// Les effets sont appliqués AU MOMENT où l'événement se produit : entre deux événements,
// le visiteur reste libre de changer de langue à la main.
// Au passage de la frontière, la langue n'est pas changée ici : le moteur demande le tableau
// à palettes (état `palettes`), et c'est lui qui change la langue (TableauPalettes.jsx).
import { useSyncExternalStore } from 'react'
import { changerLangue, lireLangue } from '../i18n/langue'
import { ecrireJSON, lireJSON } from '../lib/stockageLocal'
import { EVENEMENTS } from './evenements'
import { envoyerReseauSimule } from './horsConnexion'
import { chronologie, dureeTotale, PARCOURS, PARCOURS_DEFAUT, VITESSES } from './scenario'

const CLE = 'casino-inventions:traversee:v1'
const TAILLE_JOURNAL = 40
export const DUREE_REMOUS = 1800
// Une traversée oubliée (onglet fermé puis rouvert bien plus tard) se termine d'elle-même.
const OUBLI = 60 * 60_000

const etatInitial = () => ({
  active: false,
  parcours: PARCOURS_DEFAUT,
  vitesse: 'demo',
  debut: 0,
  pauseDepuis: null,
  index: 0,
  tunnel: false,
  reseau: 'normal', // réseau SIMULÉ : 'normal' | 'faible' | 'coupe'
  journal: [], // [{ id, quand (horodatage), manuel }]
  annonce: null, // { id, n } — n change à chaque annonce, même pour un événement répété
  remous: 0, // horodatage du dernier remous
  palettes: null, // { vers: 'fr'|'en', n, quand, traite } — tableau à palettes demandé
})

function normaliser(d) {
  const base = etatInitial()
  if (!d || typeof d !== 'object') return base
  return {
    ...base,
    ...d,
    parcours: PARCOURS[d.parcours] ? d.parcours : base.parcours,
    vitesse: VITESSES[d.vitesse] ? d.vitesse : base.vitesse,
    reseau: ['normal', 'faible', 'coupe'].includes(d.reseau) ? d.reseau : 'normal',
    journal: Array.isArray(d.journal) ? d.journal.slice(-TAILLE_JOURNAL) : [],
    annonce: d.annonce && EVENEMENTS[d.annonce.id] ? d.annonce : null,
    palettes: d.palettes && ['fr', 'en'].includes(d.palettes.vers) ? d.palettes : null,
  }
}

// Une demande de tableau à palettes plus vieille que ça (page rouverte bien après) change
// la langue sans jouer le tableau.
const PEREMPTION_PALETTES = 15_000

function reglerPalettesPerimees(e) {
  const p = e.palettes
  if (!p || p.traite || Date.now() - p.quand <= PEREMPTION_PALETTES) return e
  changerLangue(p.vers)
  return { ...e, palettes: { ...p, traite: true } }
}

let etat = reglerPalettesPerimees(normaliser(lireJSON(CLE, null)))
const abonnes = new Set()

function mettreAJour(suivant) {
  const reseauAvant = etat.reseau
  etat = { ...suivant, majLe: Date.now() }
  ecrireJSON(CLE, etat)
  if (etat.reseau !== reseauAvant) envoyerReseauSimule(etat.reseau)
  abonnes.forEach((prevenir) => prevenir())
}

export const lireTraversee = () => etat

export function abonner(prevenir) {
  abonnes.add(prevenir)
  return () => abonnes.delete(prevenir)
}

// Temps écoulé depuis le départ (en ms), pauses déduites.
export function ecoule(e = etat, maintenant = Date.now()) {
  if (!e.active) return 0
  return Math.max(0, (e.pauseDepuis ?? maintenant) - e.debut)
}

// Applique un événement à un état (fonction pure).
function appliquer(e, id, { manuel = false, annoncer = true } = {}) {
  const ev = EVENEMENTS[id]
  if (!ev) return e
  const { effets } = ev
  // Frontière : le tableau à palettes s'en charge (et l'annonce, une seule, c'est lui).
  const parTableau = Boolean(effets.langue && ev.tableau)
  if (effets.langue && !parTableau) changerLangue(effets.langue)
  return {
    ...e,
    palettes: parTableau
      ? { vers: effets.langue, n: (e.palettes?.n ?? 0) + 1, quand: Date.now(), traite: false }
      : e.palettes,
    tunnel: effets.tunnel ?? e.tunnel,
    reseau: effets.reseau ?? e.reseau,
    remous: effets.remous ? Date.now() : e.remous,
    journal: [...e.journal, { id, quand: Date.now(), manuel }].slice(-TAILLE_JOURNAL),
    // langue : celle du moment de l'annonce (lue telle quelle par les lecteurs d'écran).
    annonce:
      annoncer && !parTableau
        ? { id, n: (e.annonce?.n ?? 0) + 1, langue: lireLangue() }
        : e.annonce,
  }
}

/**
 * Embarque. `depuis` (ms, optionnel) : départ en cours de route, par exemple juste après la
 * frontière à la fin de l'arrivée en navette. Les événements déjà passés appliquent leurs
 * effets (tunnel, réseau) sans annonce ni secousse ; le tableau à palettes n'est pas rejoué.
 * `reseau` (optionnel) impose le réseau simulé du départ.
 */
export function demarrer({
  parcours = PARCOURS_DEFAUT,
  vitesse = 'demo',
  depuis = 0,
  reseau = null, // réseau simulé imposé au départ (sinon celui du scénario)
} = {}) {
  const maintenant = Date.now()
  let suivant = {
    ...etatInitial(),
    active: true,
    parcours: PARCOURS[parcours] ? parcours : PARCOURS_DEFAUT,
    vitesse: VITESSES[vitesse] ? vitesse : 'demo',
    debut: maintenant - depuis,
    annonce: etat.annonce,
    palettes: etat.palettes,
  }
  if (depuis > 0) {
    suivant = progresser(suivant, depuis, { silencieux: true })
    suivant = { ...suivant, remous: 0, annonce: null, palettes: etat.palettes }
  }
  if (reseau) suivant = { ...suivant, reseau }
  mettreAJour(suivant)
  avancer()
}

/** Le tableau à palettes a fini son travail (ou a été passé). */
export function palettesTraitees() {
  if (etat.palettes && !etat.palettes.traite) {
    mettreAJour({ ...etat, palettes: { ...etat.palettes, traite: true } })
  }
}

/**
 * Demande le tableau à palettes hors scénario (fin de l'arrivée en navette).
 * fondu : version courte en fondu, mots déjà traduits (arrivée sans 3D).
 */
export function jouerPalettes(vers, { fondu = false } = {}) {
  mettreAJour({
    ...etat,
    palettes: { vers, n: (etat.palettes?.n ?? 0) + 1, quand: Date.now(), traite: false, fondu },
  })
}

// Déclenche tous les événements dont l'heure (t, en ms) est passée. Après un long
// rechargement, plusieurs événements peuvent tomber d'un coup : tous leurs effets
// s'appliquent, seule la dernière annonce s'affiche.
function progresser(e, t, { silencieux = false } = {}) {
  const chrono = chronologie(e.parcours, e.vitesse)
  let suivant = e
  while (suivant.index < chrono.length && chrono[suivant.index].t <= t) {
    const { id, t: heure } = chrono[suivant.index]
    const dernier = suivant.index + 1 >= chrono.length || chrono[suivant.index + 1].t > t
    suivant = {
      ...appliquer(suivant, id, { annoncer: dernier && !silencieux }),
      index: suivant.index + 1,
    }
    // Un remous manqué pendant que la page était fermée ne secoue pas l'écran au retour.
    if (id === 'remous' && t - heure > DUREE_REMOUS) suivant.remous = 0
  }
  return suivant
}

// Appelée toutes les 500 ms par <MoteurTraversee>.
export function avancer() {
  if (!etat.active) return
  if (etat.pauseDepuis) {
    // Une traversée laissée en pause (dans le tunnel, réseau coupé…) ne dure pas des jours.
    if (Date.now() - etat.pauseDepuis > OUBLI) terminer()
    return
  }
  const t = ecoule()
  if (t > dureeTotale(etat.parcours, etat.vitesse) + OUBLI) {
    terminer()
    return
  }
  const suivant = progresser(etat, t)
  if (suivant !== etat) mettreAJour(suivant)
}

export function mettreEnPause() {
  if (!etat.active || etat.pauseDepuis) return
  mettreAJour({ ...etat, pauseDepuis: Date.now() })
}

export function reprendre() {
  if (!etat.active || !etat.pauseDepuis) return
  mettreAJour({ ...etat, debut: etat.debut + (Date.now() - etat.pauseDepuis), pauseDepuis: null })
}

// Saute directement au prochain événement de la chronologie (même en pause).
export function evenementSuivant() {
  if (!etat.active) return
  const prochain = chronologie(etat.parcours, etat.vitesse)[etat.index]
  if (!prochain) return
  const maintenant = Date.now()
  const recale = {
    ...etat,
    debut: maintenant - prochain.t,
    pauseDepuis: etat.pauseDepuis ? maintenant : null,
  }
  mettreAJour(progresser(recale, prochain.t))
}

// Événement manuel (tableau de bord), même sans traversée en cours.
export function declencher(id) {
  if (!EVENEMENTS[id]) return
  mettreAJour(appliquer(etat, id, { manuel: true }))
}

// Secousse seule (événement aléatoire « tremblement marin ») : ni journal ni annonce du
// scénario, la carte vient des événements aléatoires.
export function secouer() {
  mettreAJour({ ...etat, remous: Date.now() })
}

export function fermerAnnonce() {
  if (etat.annonce) mettreAJour({ ...etat, annonce: null })
}

export function terminer() {
  mettreAJour({ ...etatInitial(), journal: etat.journal })
}

// Au chargement : une traversée oubliée se termine, et le service worker reçoit l'état du réseau simulé (il a pu redémarrer).
avancer()
envoyerReseauSimule(etat.reseau)

// Garde les onglets ouverts synchronisés.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== CLE) return
    etat = normaliser(lireJSON(CLE, null))
    abonnes.forEach((prevenir) => prevenir())
  })
}

/**
 * État de la traversée (lecture seule) et actions.
 * const { active, tunnel, reseau, annonce, ... } = useTraversee()
 */
export function useTraversee() {
  return useSyncExternalStore(abonner, lireTraversee)
}
