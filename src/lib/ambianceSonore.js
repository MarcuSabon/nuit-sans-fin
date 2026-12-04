// Ambiance sonore : une petite musique lofi en fond et, dans le casino, des bruits de salle
// (murmure, machines à sous, jetons, bille de roulette). Tout est fabriqué par le navigateur
// (Web Audio) : aucun fichier à télécharger, marche hors ligne.
// Activé par défaut (choix de l'équipe) : le navigateur ne le lance qu'au premier geste du
// visiteur (clic ou touche). Le bouton « Son », toujours visible, le coupe ; ce choix est
// retenu dans le navigateur. Onglet caché : tout se met en pause.
// Un gain de jetons fait tinter des jetons (abonnement à la progression).
import { useSyncExternalStore } from 'react'
import { abonner as abonnerProgression, lireProgression } from './progression'
import { ecrireJSON, lireJSON } from './stockageLocal'

const CLE = 'casino-inventions:son-ambiance'
const VOLUME = { maitre: 0.9, musique: 0.22, salle: 0.5 }

let actif = lireJSON(CLE, true) !== false // activé par défaut
let casino = false // bruits de salle seulement dans le casino
const abonnes = new Set()

// --- État du visiteur (bouton) ---

export function basculerSon() {
  actif = !actif
  ecrireJSON(CLE, actif)
  abonnes.forEach((f) => f())
  if (actif) demarrer()
  else arreter()
}

function abonner(f) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

/** true si le son est activé. */
export function useSonActif() {
  return useSyncExternalStore(abonner, () => actif)
}

/** Le casino s'affiche (bruits de salle) ou non (quai, train, autres pages). */
export function reglerAmbiance({ casino: dansLeCasino }) {
  casino = Boolean(dansLeCasino)
  if (moteur)
    moteur.salle.gain.setTargetAtTime(casino ? VOLUME.salle : 0, moteur.ctx.currentTime, 0.8)
}

// --- Moteur audio ---

let moteur = null // { ctx, maitre, musique, salle, bruit, minuterie, ... }

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

function tamponBruit(ctx, secondes, brun = false) {
  const n = Math.round(ctx.sampleRate * secondes)
  const tampon = ctx.createBuffer(1, n, ctx.sampleRate)
  const d = tampon.getChannelData(0)
  let dernier = 0
  for (let i = 0; i < n; i += 1) {
    const blanc = Math.random() * 2 - 1
    if (brun) {
      dernier = (dernier + 0.02 * blanc) / 1.02
      d[i] = dernier * 3.5
    } else d[i] = blanc
  }
  return tampon
}

// Craquements de vinyle : un souffle très bas et quelques clics.
function tamponVinyle(ctx) {
  const n = Math.round(ctx.sampleRate * 3)
  const tampon = ctx.createBuffer(1, n, ctx.sampleRate)
  const d = tampon.getChannelData(0)
  for (let i = 0; i < n; i += 1) {
    d[i] = (Math.random() * 2 - 1) * 0.015
    if (Math.random() < 0.0004) d[i] += (Math.random() < 0.5 ? -1 : 1) * (0.3 + Math.random() * 0.4)
  }
  return tampon
}

function creerMoteur() {
  const ctx = new AudioContext()
  const maitre = ctx.createGain()
  maitre.gain.value = 0
  maitre.connect(ctx.destination)

  // Musique : un filtre passe-bas global la rend chaude et feutrée.
  const chaleur = ctx.createBiquadFilter()
  chaleur.type = 'lowpass'
  chaleur.frequency.value = 3200
  const musique = ctx.createGain()
  musique.gain.value = VOLUME.musique
  musique.connect(chaleur).connect(maitre)

  // Pleurage de bande : une lente ondulation de la hauteur des notes.
  const pleurage = ctx.createOscillator()
  pleurage.frequency.value = 0.35
  const profondeur = ctx.createGain()
  profondeur.gain.value = 9 // cents
  pleurage.connect(profondeur)
  pleurage.start()

  const vinyle = ctx.createBufferSource()
  vinyle.buffer = tamponVinyle(ctx)
  vinyle.loop = true
  const volumeVinyle = ctx.createGain()
  volumeVinyle.gain.value = 0.5
  vinyle.connect(volumeVinyle).connect(musique)
  vinyle.start()

  // Salle du casino : un murmure de foule (bruit brun filtré, qui respire).
  const salle = ctx.createGain()
  salle.gain.value = casino ? VOLUME.salle : 0
  salle.connect(maitre)
  const murmure = ctx.createBufferSource()
  murmure.buffer = tamponBruit(ctx, 4, true)
  murmure.loop = true
  const sourd = ctx.createBiquadFilter()
  sourd.type = 'lowpass'
  sourd.frequency.value = 450
  const volumeMurmure = ctx.createGain()
  volumeMurmure.gain.value = 0.09
  const souffle = ctx.createOscillator()
  souffle.frequency.value = 0.08
  const amplitude = ctx.createGain()
  amplitude.gain.value = 0.03
  souffle.connect(amplitude).connect(volumeMurmure.gain)
  souffle.start()
  murmure.connect(sourd).connect(volumeMurmure).connect(salle)
  murmure.start()

  return {
    ctx,
    maitre,
    musique,
    salle,
    profondeur,
    bruit: tamponBruit(ctx, 1),
    pas: 0, // double-croche courante
    prochainPas: ctx.currentTime + 0.1,
    prochainEvenement: ctx.currentTime + 3,
    minuterie: null,
  }
}

// --- Musique lofi : 72 bpm, Fmaj7 – Em7 – Dm7 – Cmaj7, un accord par mesure ---

const TEMPO = 72
const DOUBLE = 60 / TEMPO / 4 // durée d'une double-croche (s)
const ACCORDS = [
  [53, 57, 60, 64],
  [52, 55, 59, 62],
  [50, 53, 57, 60],
  [48, 52, 55, 59],
]
const GAMME = [72, 74, 76, 79, 81, 84] // pentatonique, pour la mélodie

function note(
  m,
  frequence,
  quand,
  duree,
  { volume = 0.12, type = 'triangle', coupure = 1500 } = {},
) {
  const { ctx } = m
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.value = frequence
  m.profondeur.connect(osc.detune)
  const filtre = ctx.createBiquadFilter()
  filtre.type = 'lowpass'
  filtre.frequency.value = coupure
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, quand)
  g.gain.linearRampToValueAtTime(volume, quand + 0.03)
  g.gain.setTargetAtTime(volume * 0.55, quand + 0.05, 0.4)
  g.gain.setTargetAtTime(0, quand + duree, 0.25)
  osc.connect(filtre).connect(g).connect(m.musique)
  osc.start(quand)
  osc.stop(quand + duree + 1.5)
  osc.onended = () => m.profondeur.disconnect(osc.detune)
}

function grosseCaisse(m, quand) {
  const { ctx } = m
  const osc = ctx.createOscillator()
  osc.frequency.setValueAtTime(110, quand)
  osc.frequency.exponentialRampToValueAtTime(42, quand + 0.14)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.7, quand)
  g.gain.exponentialRampToValueAtTime(0.001, quand + 0.4)
  osc.connect(g).connect(m.musique)
  osc.start(quand)
  osc.stop(quand + 0.45)
}

function bruitCourt(m, sortie, quand, { type, frequence, q = 1, volume, duree }) {
  const { ctx } = m
  const source = ctx.createBufferSource()
  source.buffer = m.bruit
  const filtre = ctx.createBiquadFilter()
  filtre.type = type
  filtre.frequency.value = frequence
  filtre.Q.value = q
  const g = ctx.createGain()
  g.gain.setValueAtTime(volume, quand)
  g.gain.exponentialRampToValueAtTime(0.001, quand + duree)
  source.connect(filtre).connect(g).connect(sortie)
  source.start(quand, Math.random() * 0.5)
  source.stop(quand + duree + 0.05)
}

function jouerPas(m, pas, quand) {
  const dansMesure = pas % 16
  const accord = ACCORDS[Math.floor(pas / 16) % ACCORDS.length]
  // Croches balancées (swing) : la deuxième de chaque paire arrive un peu en retard.
  const swing = pas % 4 === 2 ? DOUBLE * 0.35 : 0
  const t = quand + swing

  if (dansMesure === 0) {
    accord.forEach((n, i) => note(m, hz(n), t + i * 0.012, DOUBLE * 15, { volume: 0.07 }))
    note(m, hz(accord[0] - 12), t, DOUBLE * 6, { volume: 0.16, type: 'sine', coupure: 400 })
  }
  if (dansMesure === 10)
    note(m, hz(accord[0] - 12), t, DOUBLE * 4, { volume: 0.13, type: 'sine', coupure: 400 })
  if (dansMesure === 0 || dansMesure === 8 || (dansMesure === 11 && Math.random() < 0.5))
    grosseCaisse(m, t)
  if (dansMesure === 4 || dansMesure === 12)
    bruitCourt(m, m.musique, t, {
      type: 'bandpass',
      frequence: 1800,
      q: 0.8,
      volume: 0.22,
      duree: 0.2,
    })
  if (pas % 2 === 0)
    bruitCourt(m, m.musique, t, {
      type: 'highpass',
      frequence: 7000,
      volume: dansMesure % 4 === 0 ? 0.05 : 0.03,
      duree: 0.05,
    })
  // Une mélodie qui flâne : quelques notes au hasard, sur les croches.
  if (pas % 2 === 0 && Math.random() < 0.22) {
    const n = GAMME[Math.floor(Math.random() * GAMME.length)]
    note(m, hz(n), t, DOUBLE * 3, { volume: 0.05, type: 'sine', coupure: 2400 })
  }
}

// --- Bruits de casino, de loin, à gauche ou à droite ---

function panoramique(m, cote = Math.random() * 1.6 - 0.8) {
  const p = m.ctx.createStereoPanner()
  p.pan.value = cote
  p.connect(m.salle)
  return p
}

function machineASous(m, quand) {
  const sortie = panoramique(m)
  const notes = [1046, 1318, 1568, 2093]
  const n = 3 + Math.floor(Math.random() * 4)
  for (let i = 0; i < n; i += 1) {
    const { ctx } = m
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = notes[i % notes.length]
    const g = ctx.createGain()
    const t = quand + i * 0.11
    g.gain.setValueAtTime(0.06, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
    osc.connect(g).connect(sortie)
    osc.start(t)
    osc.stop(t + 0.3)
  }
}

function jetons(m, quand, { fort = false, cote } = {}) {
  const sortie = panoramique(m, cote)
  const n = 3 + Math.floor(Math.random() * 4)
  let t = quand
  for (let i = 0; i < n; i += 1) {
    bruitCourt(m, sortie, t, {
      type: 'bandpass',
      frequence: 4200 + Math.random() * 2500,
      q: 9,
      volume: fort ? 0.5 : 0.18,
      duree: 0.06,
    })
    t += 0.04 + Math.random() * 0.07
  }
}

function bille(m, quand) {
  const sortie = panoramique(m)
  let t = quand
  let ecart = 0.05
  for (let i = 0; i < 16; i += 1) {
    bruitCourt(m, sortie, t, { type: 'bandpass', frequence: 3000, q: 6, volume: 0.1, duree: 0.03 })
    t += ecart
    ecart *= 1.18
  }
}

const EVENEMENTS = [machineASous, jetons, jetons, bille]

// --- Boucle : programme un peu d'avance (pas de saccade si le navigateur est occupé) ---

function boucle() {
  const m = moteur
  const avance = m.ctx.currentTime + 0.25
  while (m.prochainPas < avance) {
    jouerPas(m, m.pas, m.prochainPas)
    m.pas += 1
    m.prochainPas += DOUBLE
  }
  if (casino && m.prochainEvenement < avance) {
    EVENEMENTS[Math.floor(Math.random() * EVENEMENTS.length)](m, m.prochainEvenement)
    m.prochainEvenement += 2.5 + Math.random() * 5
  } else if (!casino && m.prochainEvenement < avance) m.prochainEvenement = avance + 2
}

function demarrer() {
  if (typeof window === 'undefined' || !window.AudioContext) return
  try {
    moteur ??= creerMoteur()
    const m = moteur
    m.ctx.resume().catch(() => {})
    m.prochainPas = Math.max(m.prochainPas, m.ctx.currentTime + 0.1)
    m.prochainEvenement = Math.max(m.prochainEvenement, m.ctx.currentTime + 2)
    m.maitre.gain.setTargetAtTime(VOLUME.maitre, m.ctx.currentTime, 0.6)
    m.minuterie ??= setInterval(boucle, 60)
  } catch {
    // Pas de son possible : le site marche sans.
  }
}

function arreter() {
  if (!moteur) return
  const m = moteur
  m.maitre.gain.setTargetAtTime(0, m.ctx.currentTime, 0.15)
  clearInterval(m.minuterie)
  m.minuterie = null
  setTimeout(() => {
    if (!actif) m.ctx.suspend().catch(() => {})
  }, 800)
}

// Un gain de jetons fait tinter des jetons, tout près (même hors du casino).
let jetonsAvant = lireProgression().jetons
abonnerProgression(() => {
  const { jetons: maintenant } = lireProgression()
  if (actif && moteur && maintenant > jetonsAvant && moteur.ctx.state === 'running')
    jetons(moteur, moteur.ctx.currentTime + 0.02, { fort: true, cote: 0 })
  jetonsAvant = maintenant
})

if (typeof window !== 'undefined') {
  // Son activé (par défaut ou retenu) : le navigateur n'autorise le son qu'après un geste du
  // visiteur. On réessaie à chaque geste tant que le son ne tourne pas vraiment.
  const geste = () => {
    if (!actif) return
    demarrer()
    moteur?.ctx
      .resume()
      .then(() => {
        if (moteur.ctx.state !== 'running') return
        window.removeEventListener('pointerdown', geste)
        window.removeEventListener('keydown', geste)
      })
      .catch(() => {})
  }
  window.addEventListener('pointerdown', geste)
  window.addEventListener('keydown', geste)
  document.addEventListener('visibilitychange', () => {
    if (!moteur || !actif) return
    if (document.hidden) {
      clearInterval(moteur.minuterie)
      moteur.minuterie = null
      moteur.ctx.suspend().catch(() => {})
    } else demarrer()
  })
}
