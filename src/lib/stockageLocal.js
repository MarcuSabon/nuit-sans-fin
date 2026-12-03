// Accès protégé au localStorage : il peut être indisponible (navigation privée, stockage bloqué).
// Dans ce cas, on continue en mémoire sans planter.

export function lireJSON(cle, defaut) {
  try {
    const valeur = localStorage.getItem(cle)
    return valeur ? JSON.parse(valeur) : defaut
  } catch {
    return defaut
  }
}

export function ecrireJSON(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur))
  } catch {
    // Stockage indisponible : la progression reste en mémoire pour cette visite.
  }
}
