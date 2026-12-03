// Progression du visiteur : jetons et inventions découvertes, gardées dans le navigateur.
// Les composants n'importent pas ce module : ils utilisent le hook useProgression().
import { ecrireJSON, lireJSON } from './stockageLocal'

const CLE = 'casino-inventions:progression:v1'
export const JETONS_DEPART = 10

const etatInitial = () => ({ jetons: JETONS_DEPART, decouvertes: {} })

function normaliser(donnees) {
  if (!donnees || typeof donnees !== 'object') return etatInitial()
  const jetons =
    Number.isInteger(donnees.jetons) && donnees.jetons >= 0 ? donnees.jetons : JETONS_DEPART
  const decouvertes =
    donnees.decouvertes && typeof donnees.decouvertes === 'object' ? donnees.decouvertes : {}
  return { jetons, decouvertes }
}

let etat = normaliser(lireJSON(CLE, null))
const abonnes = new Set()

function mettreAJour(suivant) {
  etat = suivant
  ecrireJSON(CLE, etat)
  abonnes.forEach((prevenir) => prevenir())
}

export const lireProgression = () => etat

export function abonner(prevenir) {
  abonnes.add(prevenir)
  return () => abonnes.delete(prevenir)
}

export function gagnerJetons(n) {
  if (n > 0) mettreAJour({ ...etat, jetons: etat.jetons + n })
}

// Renvoie false (sans rien dépenser) si le solde est insuffisant : jamais de solde négatif.
export function depenserJetons(n) {
  if (n <= 0 || etat.jetons < n) return false
  mettreAJour({ ...etat, jetons: etat.jetons - n })
  return true
}

const RESULTATS = ['vu', 'reussi', 'rate']

// resultat : 'vu' (affichée), 'reussi' (bonne réponse) ou 'rate' (mauvaise réponse).
export function enregistrer(id, resultat) {
  if (!RESULTATS.includes(resultat)) return
  const avant = etat.decouvertes[id] ?? { vu: 0, reussi: 0, rate: 0 }
  mettreAJour({
    ...etat,
    decouvertes: {
      ...etat.decouvertes,
      [id]: { ...avant, [resultat]: avant[resultat] + 1, derniere: Date.now() },
    },
  })
}

export function reinitialiser() {
  mettreAJour(etatInitial())
}

// Garde les onglets ouverts synchronisés.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== CLE) return
    etat = normaliser(lireJSON(CLE, null))
    abonnes.forEach((prevenir) => prevenir())
  })
}
