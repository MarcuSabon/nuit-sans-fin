import { ecrireJSON, lireJSON } from './stockageLocal.js'

export const CLE_MASCOTTE = 'casino-inventions:mascotte:v1'
export const PREFERENCES_MASCOTTE = Object.freeze({
  reduite: false,
  silencieuse: false,
  frequence: 'discrete',
  comparaison: false,
})

export function normaliserPreferences(valeur) {
  const source = valeur && typeof valeur === 'object' && !Array.isArray(valeur) ? valeur : {}
  return {
    reduite: typeof source.reduite === 'boolean' ? source.reduite : false,
    silencieuse: typeof source.silencieuse === 'boolean' ? source.silencieuse : false,
    frequence: ['demande', 'discrete', 'bavarde'].includes(source.frequence)
      ? source.frequence
      : 'discrete',
    comparaison: typeof source.comparaison === 'boolean' ? source.comparaison : false,
  }
}

export const lirePreferencesMascotte = () => normaliserPreferences(lireJSON(CLE_MASCOTTE, null))
export const sauverPreferencesMascotte = (valeur) => ecrireJSON(CLE_MASCOTTE, valeur)

const CLE_VISITE = 'casino-inventions:mascotte:session:v1'

export function lireAccueilPresente() {
  try {
    return sessionStorage.getItem(CLE_VISITE) === 'presente'
  } catch {
    return false
  }
}

export function memoriserAccueil() {
  try {
    sessionStorage.setItem(CLE_VISITE, 'presente')
  } catch {
    // Le contrôleur conserve aussi cet état en mémoire pendant la visite.
  }
}
