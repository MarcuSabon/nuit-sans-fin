// Contenus traduits (machines, inventions, catégories) avec repli sur le français.
// Chaque champ renvoie { texte, lang } : `lang` vaut 'fr' quand le texte n'est pas traduit,
// pour que les lecteurs d'écran le prononcent correctement (attribut lang sur l'élément).
import { useMemo } from 'react'
import { CATEGORIES } from '../data/inventions.js'
import { CATEGORIES_EN, INVENTIONS_EN, LIEUX_EN, MACHINES_EN } from './contenus.en.js'
import { useTraduction } from './useTraduction.js'

export function champTraduit(objet, champ, langue, tableEn = {}) {
  const francais = objet?.[champ] ?? ''
  if (langue === 'fr') return { texte: francais, lang: undefined }
  const anglais = objet?.en?.[champ] ?? tableEn[objet?.id]?.[champ]
  return anglais ? { texte: anglais, lang: undefined } : { texte: francais, lang: 'fr' }
}

export function nomCategorie(cle, langue) {
  const francais = CATEGORIES[cle]?.nom ?? cle
  if (langue === 'fr') return { texte: francais, lang: undefined }
  return CATEGORIES_EN[cle]
    ? { texte: CATEGORIES_EN[cle], lang: undefined }
    : { texte: francais, lang: 'fr' }
}

// Nom d'un lieu ou d'un élément du décor (plan.js) : { texte, lang }.
export function lieuTraduit(francais, langue) {
  if (langue === 'fr' || !francais) return { texte: francais, lang: undefined }
  return LIEUX_EN[francais]
    ? { texte: LIEUX_EN[francais], lang: undefined }
    : { texte: francais, lang: 'fr' }
}

// « vers 1450 », « 3500 av. J.-C. » / « c. 1450 », « 3500 BC ».
export function anneeTraduite(annee, environ, langue) {
  if (langue === 'en') {
    const texte = annee < 0 ? `${-annee} BC` : String(annee)
    return environ ? `c. ${texte}` : texte
  }
  const texte = annee < 0 ? `${-annee} av. J.-C.` : String(annee)
  return environ ? `vers ${texte}` : texte
}

export const machineTraduite = (machine, langue) => ({
  nom: champTraduit(machine, 'nom', langue, MACHINES_EN),
  accroche: champTraduit(machine, 'accroche', langue, MACHINES_EN),
  mecanique: champTraduit(machine, 'mecanique', langue, MACHINES_EN),
  probabilites: champTraduit(machine, 'probabilites', langue, MACHINES_EN),
})

export const inventionTraduite = (inv, langue) => ({
  nom: champTraduit(inv, 'nom', langue, INVENTIONS_EN),
  resume: champTraduit(inv, 'resume', langue, INVENTIONS_EN),
  inventeur: champTraduit(inv, 'inventeur', langue, INVENTIONS_EN),
  lieu: champTraduit(inv, 'lieu', langue, INVENTIONS_EN),
  annee: anneeTraduite(inv.annee, inv.environ, langue),
})

/**
 * Accès aux contenus dans la langue courante.
 * const { machine, invention, categorie, lieu } = useContenus()
 * <span lang={machine(m).nom.lang}>{machine(m).nom.texte}</span>  — ou <Traduit valeur={…} />
 */
export function useContenus() {
  const { langue } = useTraduction()
  return useMemo(
    () => ({
      langue,
      machine: (m) => machineTraduite(m, langue),
      invention: (inv) => inventionTraduite(inv, langue),
      categorie: (cle) => nomCategorie(cle, langue),
      lieu: (francais) => lieuTraduit(francais, langue),
    }),
    [langue],
  )
}
