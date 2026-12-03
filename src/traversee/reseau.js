// État du réseau vu par le visiteur : 'en-ligne' | 'faible' | 'hors-ligne', et sa cause
// ('simulation' pendant une démo, 'reel' sinon). On garde la PIRE de ces sources :
//  - le réseau simulé de la traversée (moteur.js) ;
//  - navigator.onLine et ses événements ;
//  - navigator.connection.effectiveType (2G = faible), quand le navigateur le donne ;
//  - une sonde /__sonde toutes les 15 s pendant une traversée
//    (plus de 1,8 s = faible, échec = hors ligne).
import { useSyncExternalStore } from 'react'
import { abonner as abonnerTraversee, lireTraversee } from './moteur'

const GRAVITE = { 'en-ligne': 0, faible: 1, 'hors-ligne': 2 }
const DEPUIS_SIMULATION = { normal: 'en-ligne', faible: 'faible', coupe: 'hors-ligne' }
const SEUIL_LENT = 1800
const INTERVALLE_SONDE = 15_000
const DELAI_MAX_SONDE = 6000

let sonde = null // résultat de la dernière sonde, ou null
let minuterieSonde = null
const abonnes = new Set()
let instantane = null

function enLigneNavigateur() {
  if (typeof navigator === 'undefined') return 'en-ligne'
  if (navigator.onLine === false) return 'hors-ligne'
  const type = navigator.connection?.effectiveType
  return type === 'slow-2g' || type === '2g' ? 'faible' : 'en-ligne'
}

function calculer() {
  const simule = DEPUIS_SIMULATION[lireTraversee().reseau] ?? 'en-ligne'
  const reel = [enLigneNavigateur(), sonde ?? 'en-ligne'].reduce((a, b) =>
    GRAVITE[b] > GRAVITE[a] ? b : a,
  )
  // Pendant une simulation, la sonde passe par le service worker qui ralentit ou coupe :
  // à gravité égale, la cause affichée est la simulation.
  const cause = GRAVITE[simule] > 0 && GRAVITE[simule] >= GRAVITE[reel] ? 'simulation' : 'reel'
  const etat = GRAVITE[simule] >= GRAVITE[reel] ? simule : reel
  return { etat, cause }
}

function prevenir() {
  const suivant = calculer()
  if (instantane && suivant.etat === instantane.etat && suivant.cause === instantane.cause) return
  instantane = suivant
  abonnes.forEach((f) => f())
}

export function lireReseau() {
  if (!instantane) instantane = calculer()
  return instantane
}

export function abonner(f) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

async function sonder() {
  const controleur = new AbortController()
  const minuterie = setTimeout(() => controleur.abort(), DELAI_MAX_SONDE)
  const depart = performance.now()
  try {
    const reponse = await fetch(`/__sonde?t=${Date.now()}`, {
      cache: 'no-store',
      signal: controleur.signal,
    })
    if (!reponse.ok || reponse.headers.get('X-Traversee-Reseau') === 'coupe') {
      throw new Error('hors ligne')
    }
    sonde = performance.now() - depart > SEUIL_LENT ? 'faible' : 'en-ligne'
  } catch {
    sonde = 'hors-ligne'
  } finally {
    clearTimeout(minuterie)
  }
  prevenir()
}

// La sonde ne tourne que pendant une traversée (pas de requêtes inutiles sinon).
export function demarrerSonde() {
  if (minuterieSonde) return
  sonder()
  minuterieSonde = setInterval(sonder, INTERVALLE_SONDE)
}

export function arreterSonde() {
  clearInterval(minuterieSonde)
  minuterieSonde = null
  sonde = null
  prevenir()
}

// Sonde immédiate (au retour de l'événement « online », ou à la demande).
export const sonderMaintenant = sonder

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    if (minuterieSonde) sonder()
    prevenir()
  })
  window.addEventListener('offline', prevenir)
  navigator.connection?.addEventListener?.('change', prevenir)
  // Quand la simulation change, l'ancienne mesure de la sonde ne vaut plus : on la refait
  // (après un court délai, le temps que le service worker reçoive le nouveau réglage).
  let simulationAvant = lireTraversee().reseau
  abonnerTraversee(() => {
    const simulation = lireTraversee().reseau
    if (simulation !== simulationAvant) {
      simulationAvant = simulation
      sonde = null
      if (minuterieSonde) setTimeout(sonder, 300)
    }
    prevenir()
  })
}

/**
 * const { etat, cause } = useReseau()
 * etat : 'en-ligne' | 'faible' | 'hors-ligne' ; cause : 'simulation' | 'reel'
 */
export function useReseau() {
  return useSyncExternalStore(abonner, lireReseau)
}
