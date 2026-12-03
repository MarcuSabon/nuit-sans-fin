import { useCallback, useSyncExternalStore } from 'react'
import { DICTIONNAIRE } from './dictionnaire.js'
import { abonner, basculerLangue, changerLangue, lireLangue } from './langue.js'

/**
 * Traduit une clé. Les valeurs du dictionnaire sont des chaînes (avec des {variables})
 * ou des fonctions (pour les pluriels) : t('jetons', { n: 3 }).
 * Repli : français, puis la clé elle-même (repérable à l'écran).
 */
export function traduire(langue, cle, vars = {}, dicoLocal = null) {
  const valeur =
    dicoLocal?.[langue]?.[cle] ??
    DICTIONNAIRE[langue]?.[cle] ??
    dicoLocal?.fr?.[cle] ??
    DICTIONNAIRE.fr[cle] ??
    cle
  if (typeof valeur === 'function') return valeur(vars)
  return valeur.replace(/\{(\w+)\}/g, (tout, nom) => (nom in vars ? String(vars[nom]) : tout))
}

/**
 * Langue courante et traduction.
 * const { langue, t, changerLangue, basculerLangue } = useTraduction()
 * Une machine peut passer son propre dictionnaire { fr: {…}, en: {…} } : useTraduction(TEXTES).
 */
export function useTraduction(dicoLocal = null) {
  const langue = useSyncExternalStore(abonner, lireLangue)
  const t = useCallback((cle, vars) => traduire(langue, cle, vars, dicoLocal), [langue, dicoLocal])
  return { langue, t, changerLangue, basculerLangue }
}
