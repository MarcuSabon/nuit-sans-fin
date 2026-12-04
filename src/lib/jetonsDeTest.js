// Jetons de test : ajouter ?jetons=50 à l'adresse donne 50 jetons d'un coup (pour tester le
// wagon-musée et les machines). Seulement en local et sur les aperçus Firebase (adresse en
// « --… .web.app »), jamais sur le site principal. Le paramètre est retiré de l'adresse
// aussitôt : recharger la page ne redonne rien.
import { gagnerJetons } from './progression'

const MAX = 1000

function hoteDeTest(hote) {
  return hote === 'localhost' || hote === '127.0.0.1' || /--.+\.web\.app$/.test(hote)
}

export function appliquerJetonsDeTest() {
  if (typeof window === 'undefined' || !hoteDeTest(window.location.hostname)) return
  const url = new URL(window.location.href)
  const n = Number.parseInt(url.searchParams.get('jetons') ?? '', 10)
  if (!Number.isInteger(n) || n <= 0) return
  gagnerJetons(Math.min(n, MAX))
  url.searchParams.delete('jetons')
  window.history.replaceState(window.history.state, '', url)
}
