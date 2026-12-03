// Langue de l'interface (fr ou en), partagée par tout le site et retenue dans le navigateur.
// Les composants utilisent le hook useTraduction() ; le moteur de traversée appelle
// changerLangue() directement (contrôle britannique → anglais, retour en France → français).
import { ecrireJSON, lireJSON } from '../lib/stockageLocal.js'

const CLE = 'casino-inventions:langue'
export const LANGUES = ['fr', 'en']

function langueDuNavigateur() {
  try {
    return navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'fr'
  } catch {
    return 'fr'
  }
}

function langueValide(valeur) {
  return LANGUES.includes(valeur) ? valeur : null
}

let langue = langueValide(lireJSON(CLE, null)) ?? langueDuNavigateur()
const abonnes = new Set()

function appliquer() {
  if (typeof document !== 'undefined') document.documentElement.lang = langue
}
appliquer()

export const lireLangue = () => langue

export function abonner(prevenir) {
  abonnes.add(prevenir)
  return () => abonnes.delete(prevenir)
}

export function changerLangue(suivante) {
  if (!langueValide(suivante) || suivante === langue) return
  langue = suivante
  ecrireJSON(CLE, langue)
  appliquer()
  abonnes.forEach((prevenir) => prevenir())
}

export function basculerLangue() {
  changerLangue(langue === 'fr' ? 'en' : 'fr')
}

// Garde les onglets ouverts dans la même langue.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== CLE) return
    const valeur = langueValide(lireJSON(CLE, null))
    if (!valeur || valeur === langue) return
    langue = valeur
    appliquer()
    abonnes.forEach((prevenir) => prevenir())
  })
}
