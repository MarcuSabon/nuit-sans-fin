// « Préparer le voyage » : télécharge à l'avance tout ce qui manque (3D comprise) dans le
// cache du service worker, pour que le casino entier marche sous la Manche.
// Progression observable avec le hook usePreparation().
import { useSyncExternalStore } from 'react'

const ETAT_INITIAL = { statut: 'inconnu', fait: 0, total: 0, fichiers: 0, erreur: null }
// statut : 'inconnu' | 'indisponible' (pas de service worker, ex. en dev) | 'a-faire'
//        | 'en-cours' | 'pret' | 'erreur'

let etat = ETAT_INITIAL
const abonnes = new Set()

function mettreAJour(changements) {
  etat = { ...etat, ...changements }
  abonnes.forEach((prevenir) => prevenir())
}

function abonner(prevenir) {
  abonnes.add(prevenir)
  return () => abonnes.delete(prevenir)
}

async function lireManifeste() {
  if (typeof caches === 'undefined') return null
  try {
    const reponse = await fetch('/traversee-manifeste.json', { cache: 'no-store' })
    if (!reponse.ok) throw new Error('manifeste absent')
    return await reponse.json()
  } catch {
    // Hors ligne : le manifeste n'est pas en cache (no-cache) ; on retente plus tard.
    return null
  }
}

const fichiersDu = (m) => [...m.coeur, ...m.troisD]
const tailleDe = (m, url) => m.octets[url] ?? 0

// Regarde ce qui est déjà gardé, sans rien télécharger.
export async function verifierPreparation() {
  if (etat.statut === 'en-cours') return
  const m = await lireManifeste()
  if (!m) {
    if (etat.statut === 'inconnu') mettreAJour({ statut: 'indisponible' })
    return
  }
  let fait = 0
  let total = 0
  let manquants = 0
  for (const url of fichiersDu(m)) {
    total += tailleDe(m, url)
    if (await caches.match(url)) fait += tailleDe(m, url)
    else manquants += 1
  }
  mettreAJour({ statut: manquants ? 'a-faire' : 'pret', fait, total, fichiers: manquants })
}

export async function preparerVoyage() {
  if (etat.statut === 'en-cours') return
  mettreAJour({ statut: 'en-cours', erreur: null })
  const m = await lireManifeste()
  if (!m) {
    mettreAJour({ statut: navigator.onLine ? 'indisponible' : 'erreur', erreur: 'reseau' })
    return
  }
  const troisD = new Set(m.troisD)
  const total = fichiersDu(m).reduce((s, url) => s + tailleDe(m, url), 0)
  let fait = 0
  let echecs = 0
  mettreAJour({ fait, total })

  for (const url of fichiersDu(m)) {
    if (!(await caches.match(url))) {
      try {
        const reponse = await fetch(url)
        if (!reponse.ok) throw new Error(String(reponse.status))
        const cache = await caches.open(
          `traversee-${troisD.has(url) ? '3d' : 'coeur'}-${m.version}`,
        )
        await cache.put(url, reponse)
      } catch {
        echecs += 1
      }
    }
    fait += tailleDe(m, url)
    mettreAJour({ fait })
  }
  mettreAJour(
    echecs
      ? { statut: 'erreur', erreur: 'reseau', fichiers: echecs }
      : { statut: 'pret', fichiers: 0 },
  )
}

/** État de la préparation, hors composant. */
export const lirePreparation = () => etat

/**
 * État de la préparation du voyage.
 * const { statut, fait, total, erreur } = usePreparation()
 */
export function usePreparation() {
  return useSyncExternalStore(abonner, () => etat)
}
