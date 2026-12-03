// Son des palettes du tableau d'affichage : de petits « clac » fabriqués par le navigateur
// (Web Audio, aucun fichier à télécharger). Coupé par défaut ; le choix du visiteur est
// retenu dans le navigateur.
import { useSyncExternalStore } from 'react'
import { ecrireJSON, lireJSON } from '../lib/stockageLocal'

const CLE = 'casino-inventions:son-palettes'
let actif = lireJSON(CLE, false) === true
let contexte = null
const abonnes = new Set()

export function basculerSonPalettes() {
  actif = !actif
  ecrireJSON(CLE, actif)
  abonnes.forEach((f) => f())
}

function abonner(f) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

/** true si le visiteur a activé le son des palettes. */
export function useSonPalettes() {
  return useSyncExternalStore(abonner, () => actif)
}

// Un bruit très court, filtré : le claquement d'une palette.
function clac(ctx, quand, tampon) {
  const source = ctx.createBufferSource()
  source.buffer = tampon
  const filtre = ctx.createBiquadFilter()
  filtre.type = 'bandpass'
  filtre.frequency.value = 2200 + Math.random() * 1200
  const volume = ctx.createGain()
  volume.gain.setValueAtTime(0.12, quand)
  volume.gain.exponentialRampToValueAtTime(0.001, quand + 0.03)
  source.connect(filtre).connect(volume).connect(ctx.destination)
  source.start(quand)
}

/**
 * Programme un claquement à chacun des instants donnés (en secondes à partir de maintenant).
 * Ne fait rien si le son est coupé.
 */
export function jouerClacs(instants) {
  if (!actif || !instants.length) return
  try {
    contexte ??= new AudioContext()
    if (contexte.state === 'suspended') contexte.resume()
    const n = Math.round(contexte.sampleRate * 0.03)
    const tampon = contexte.createBuffer(1, n, contexte.sampleRate)
    const donnees = tampon.getChannelData(0)
    for (let i = 0; i < n; i += 1) donnees[i] = (Math.random() * 2 - 1) * (1 - i / n)
    const depart = contexte.currentTime + 0.02
    instants.forEach((t) => clac(contexte, depart + t, tampon))
  } catch {
    // Pas de son possible : le tableau reste muet.
  }
}

/** Coupe tout de suite les claquements programmés (bouton « Passer », son coupé). */
export function arreterClacs() {
  if (!contexte) return
  contexte.close().catch(() => {})
  contexte = null
}
