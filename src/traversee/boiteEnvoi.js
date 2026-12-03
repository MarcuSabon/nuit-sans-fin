// Boîte d'envoi des cartes postales : elles sont gardées dans le navigateur et partent
// d'elles-mêmes au retour du réseau (MoteurTraversee appelle envoyerEnAttente()).
// Firebase n'est importé qu'au moment d'envoyer (jamais téléchargé pour rien).
//
// statut d'une carte : 'attente' | 'envoyee' | 'locale' (Firebase non configuré : la carte
// reste sur cet appareil).
import { useSyncExternalStore } from 'react'
import { ecrireJSON, lireJSON } from '../lib/stockageLocal'
import { lireTraversee } from './moteur'

const CLE = 'casino-inventions:boite-envoi:v1'
const MAX_CARTES = 30
const DELAI_ENVOI = 15_000
const DELAI_RELANCE = 10_000
export const LONGUEUR_MAX = 280

const lire = () => {
  const d = lireJSON(CLE, null)
  return Array.isArray(d?.cartes) ? d.cartes : []
}

let cartes = lire()
let instantane = null
let envoiEnCours = false
const abonnes = new Set()

function mettreAJour(suivantes) {
  cartes = suivantes.slice(-MAX_CARTES)
  instantane = null
  ecrireJSON(CLE, { cartes })
  abonnes.forEach((f) => f())
}

function lireBoite() {
  if (!instantane) {
    instantane = { cartes, attente: cartes.filter((c) => c.statut === 'attente').length }
  }
  return instantane
}

function abonner(f) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

function nouvelId() {
  try {
    return crypto.randomUUID()
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  }
}

// Dépose une carte ; elle part tout de suite si le réseau le permet.
export function deposer(texte) {
  const propre = String(texte ?? '')
    .trim()
    .slice(0, LONGUEUR_MAX)
  if (!propre) return null
  const carte = { id: nouvelId(), text: propre, creeLe: Date.now(), statut: 'attente', essais: 0 }
  mettreAJour([...cartes, carte])
  envoyerEnAttente()
  return carte.id
}

const reseauPermis = () =>
  (typeof navigator === 'undefined' || navigator.onLine !== false) &&
  lireTraversee().reseau !== 'coupe'

function changerCarte(id, changements) {
  mettreAJour(cartes.map((c) => (c.id === id ? { ...c, ...changements } : c)))
}

function avecDelai(promesse) {
  return Promise.race([
    promesse,
    new Promise((_, rejeter) => setTimeout(() => rejeter(new Error('delai')), DELAI_ENVOI)),
  ])
}

// Le réseau répond-il vraiment ? (évite de demander le code de Firebase pendant que le
// service worker coupe encore tout : un import raté resterait en échec jusqu'au rechargement)
async function reseauRepond() {
  try {
    const reponse = await fetch(`/__sonde?t=${Date.now()}`, { cache: 'no-store' })
    return reponse.ok && reponse.headers.get('X-Traversee-Reseau') !== 'coupe'
  } catch {
    return false
  }
}

let relance = null
function relancerPlusTard() {
  if (relance) return
  relance = setTimeout(() => {
    relance = null
    envoyerEnAttente()
  }, DELAI_RELANCE)
}

export async function envoyerEnAttente() {
  if (envoiEnCours || !reseauPermis()) return
  const aEnvoyer = cartes.filter((c) => c.statut === 'attente')
  if (!aEnvoyer.length) return
  envoiEnCours = true
  try {
    if (!(await reseauRepond())) {
      relancerPlusTard()
      return
    }
    // Import dynamique : le code de Firebase ne se télécharge qu'ici.
    const { envoyerMessage, firebaseConfigure } = await import('../lib/messages')
    for (const carte of aEnvoyer) {
      if (!reseauPermis()) break
      if (!firebaseConfigure) {
        changerCarte(carte.id, { statut: 'locale' })
        continue
      }
      const dejaEssayee = carte.essais > 0
      changerCarte(carte.id, { essais: carte.essais + 1 })
      try {
        await avecDelai(envoyerMessage(carte.id, carte.text))
        changerCarte(carte.id, { statut: 'envoyee', envoyeeLe: Date.now() })
      } catch (erreur) {
        // L'identifiant est choisi ici : un nouvel essai d'une carte déjà arrivée est refusé
        // par les règles (pas de modification) → elle était bien partie.
        if (erreur?.code === 'permission-denied' && dejaEssayee) {
          changerCarte(carte.id, { statut: 'envoyee', envoyeeLe: Date.now() })
        }
        // Autre erreur (réseau, délai) : la carte reste en attente, on réessaiera.
        else relancerPlusTard()
      }
    }
  } catch {
    // Code de Firebase indisponible (hors ligne) : on réessaiera.
    relancerPlusTard()
  } finally {
    envoiEnCours = false
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => envoyerEnAttente())
  window.addEventListener('storage', (e) => {
    if (e.key !== CLE) return
    cartes = lire()
    instantane = null
    abonnes.forEach((f) => f())
  })
}

/**
 * const { cartes, attente } = useBoiteEnvoi()
 */
export function useBoiteEnvoi() {
  return useSyncExternalStore(abonner, lireBoite)
}
