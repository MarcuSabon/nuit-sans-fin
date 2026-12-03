// Lien entre la page et le service worker de la traversée (dist/sw.js, généré au build).
// En développement (npm run dev), il n'y a pas de service worker : la simulation du réseau
// change seulement l'interface, Firestore n'est pas vraiment coupé.

export const swDisponible = () =>
  import.meta.env.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator

export function enregistrerServiceWorker() {
  if (!swDisponible()) return
  const enregistrer = () =>
    navigator.serviceWorker
      .register('/sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(garderDejaCharges)
      .catch((erreur) => {
        console.warn('[traversée] Service worker non enregistré :', erreur)
      })
  if (document.readyState === 'complete') enregistrer()
  else window.addEventListener('load', enregistrer, { once: true })
}

// Première visite : les fichiers chargés AVANT que le service worker prenne la main (la 3D,
// un jeu déjà ouvert…) ne sont pas dans son cache. On les redemande une fois qu'il contrôle
// la page : ils viennent du cache HTTP du navigateur et le service worker les garde.
function garderDejaCharges() {
  // Un seul essai par fichier : un fetch raté (hors ligne) crée lui-même une nouvelle entrée
  // de ressource, qui relancerait le fetch sans fin.
  const essayes = new Set()
  const garder = async (entree) => {
    const u = new URL(entree.name)
    if (u.origin !== location.origin || !u.pathname.startsWith('/assets/')) return
    if (essayes.has(u.pathname)) return
    essayes.add(u.pathname)
    if (!(await caches.match(u.pathname))) fetch(u.pathname).catch(() => {})
  }
  const gardes = () => {
    performance.getEntriesByType('resource').forEach(garder)
    // Et ceux qui finissent de se charger juste après (la 3D arrive parfois en dernier).
    new PerformanceObserver((liste) => liste.getEntries().forEach(garder)).observe({
      type: 'resource',
    })
  }
  if (navigator.serviceWorker.controller) gardes()
  else navigator.serviceWorker.addEventListener('controllerchange', gardes, { once: true })
}

// Envoie le réseau simulé ('normal' | 'faible' | 'coupe') au service worker, qui le garde.
// Il est renvoyé chaque fois qu'un nouveau service worker prend le contrôle de la page.
let dernierReseau = null
export function envoyerReseauSimule(valeur) {
  if (!swDisponible()) return
  if (dernierReseau === null) {
    navigator.serviceWorker.addEventListener('controllerchange', () =>
      navigator.serviceWorker.controller?.postMessage({
        type: 'RESEAU_SIMULE',
        valeur: dernierReseau,
      }),
    )
  }
  dernierReseau = valeur
  navigator.serviceWorker.ready
    .then((enregistrement) => enregistrement.active?.postMessage({ type: 'RESEAU_SIMULE', valeur }))
    .catch(() => {})
}
