// Petits sons synthétisés avec Web Audio (aucun fichier à télécharger).
// Coupés par défaut (AGENTS.md §6) : le choix du visiteur est gardé dans ce navigateur.
import { ecrireJSON, lireJSON } from '../../../lib/stockageLocal'

const CLE = 'casino-inventions:casse-site:sons'

export const lireSonsActifs = () => lireJSON(CLE, false) === true
export const sauvegarderSonsActifs = (actifs) => ecrireJSON(CLE, actifs === true)

// [fréquence (Hz), début (s), durée (s), forme d'onde, volume]
const MELODIES = {
  raquette: [[330, 0, 0.06, 'square', 0.03]],
  fissure: [[440, 0, 0.05, 'triangle', 0.05]],
  plaque: [[660, 0, 0.08, 'square', 0.03]],
  explosion: [
    [120, 0, 0.25, 'sawtooth', 0.05],
    [70, 0.05, 0.3, 'sawtooth', 0.05],
  ],
  bonus: [
    [523, 0, 0.08, 'triangle', 0.06],
    [659, 0.08, 0.08, 'triangle', 0.06],
    [784, 0.16, 0.14, 'triangle', 0.06],
  ],
  malus: [
    [392, 0, 0.1, 'triangle', 0.06],
    [262, 0.1, 0.18, 'triangle', 0.06],
  ],
  perte: [
    [294, 0, 0.12, 'square', 0.03],
    [220, 0.12, 0.22, 'square', 0.03],
  ],
  victoire: [
    [523, 0, 0.1, 'triangle', 0.06],
    [659, 0.1, 0.1, 'triangle', 0.06],
    [784, 0.2, 0.1, 'triangle', 0.06],
    [1047, 0.3, 0.3, 'triangle', 0.06],
  ],
}

let contexte = null

function obtenirContexte() {
  if (typeof window === 'undefined') return null
  const Contexte = window.AudioContext ?? window.webkitAudioContext
  if (!Contexte) return null
  contexte ??= new Contexte()
  if (contexte.state === 'suspended') contexte.resume()
  return contexte
}

export function jouerSon(nom) {
  try {
    const audio = obtenirContexte()
    if (!audio) return
    for (const [frequence, debut, duree, forme, volume] of MELODIES[nom] ?? []) {
      const depart = audio.currentTime + debut
      const oscillateur = audio.createOscillator()
      const gain = audio.createGain()
      oscillateur.type = forme
      oscillateur.frequency.setValueAtTime(frequence, depart)
      gain.gain.setValueAtTime(volume, depart)
      gain.gain.exponentialRampToValueAtTime(0.0001, depart + duree)
      oscillateur.connect(gain).connect(audio.destination)
      oscillateur.start(depart)
      oscillateur.stop(depart + duree)
    }
  } catch {
    // Audio indisponible : le jeu continue en silence.
  }
}
