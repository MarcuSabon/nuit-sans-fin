/* global MANIFESTE */
// Service worker de la traversée sous la Manche. Ce fichier est un MODÈLE : le plugin
// scripts/vite-traversee.mjs le copie dans dist/sw.js en le précédant de
// `const MANIFESTE = { version, coeur, troisD, enLigneSeulement, octets }`.
//
// Stratégies :
//  - navigation (pages)      : réseau d'abord (3 s max), puis la page enregistrée ;
//  - /assets/ (noms hachés)  : cache d'abord ;
//  - autres fichiers du site : cache, puis mise à jour en arrière-plan ;
//  - /__sonde                : toujours le réseau (sonde de connexion de la page).
//
// Réseau simulé (message RESEAU_SIMULE envoyé par la page, gardé dans le Cache API pour
// survivre à un redémarrage du service worker) :
//  - 'normal' : comportement ci-dessus ; les autres sites et les non-GET ne sont pas touchés
//    (sauf pendant les quelques millisecondes où, juste après son réveil, le service worker
//    relit le réglage : il les laisse alors passer lui-même, pour que « coupe » tienne) ;
//  - 'faible' : 1,5 à 3 s de délai sur tout ce qui passe par le réseau ;
//  - 'coupe'  : AUCUNE requête ne sort (cache seulement ; Firestore est vraiment coupé).

const CACHE_COEUR = `traversee-coeur-${MANIFESTE.version}`
const CACHE_3D = `traversee-3d-${MANIFESTE.version}`
const CACHE_REGLAGES = 'traversee-reglages'
const CLE_RESEAU = '/__reseau-simule'
const CACHES_ACTUELS = [CACHE_COEUR, CACHE_3D, CACHE_REGLAGES]
const TROIS_D = new Set(MANIFESTE.troisD)
const DELAI_NAVIGATION = 3000

let reseau = null // 'normal' | 'faible' | 'coupe' ; null tant qu'il n'est pas relu
const reseauPret = lireReseau()

async function lireReseau() {
  try {
    const reponse = await (await caches.open(CACHE_REGLAGES)).match(CLE_RESEAU)
    const valeur = reponse ? await reponse.text() : 'normal'
    if (reseau === null) reseau = valeur
  } catch {
    if (reseau === null) reseau = 'normal'
  }
  return reseau
}

async function ecrireReseau(valeur) {
  reseau = valeur
  const cache = await caches.open(CACHE_REGLAGES)
  await cache.put(CLE_RESEAU, new Response(valeur))
}

const attendre = (ms) => new Promise((resoudre) => setTimeout(resoudre, ms))

// Tout ce qui sort sur le réseau passe par ici : coupé ou ralenti selon la simulation.
async function viaReseau(requete) {
  const etat = reseau ?? (await reseauPret)
  if (etat === 'coupe') throw new Error('Réseau coupé (simulation)')
  if (etat === 'faible') await attendre(1500 + Math.random() * 1500)
  return fetch(requete)
}

const cacheDe = (url) => (TROIS_D.has(url.pathname) ? CACHE_3D : CACHE_COEUR)

async function garder(url, reponse) {
  if (!reponse || !reponse.ok || reponse.type === 'opaque') return
  // Un fichier absent est servi comme index.html (réécriture « ** ») : ne pas le garder
  // sous le nom du fichier (ancien /assets/x.js après un déploiement…).
  const html = reponse.headers.get('content-type')?.includes('text/html')
  if (html && url.pathname !== '/' && url.pathname !== '/index.html') return
  const cache = await caches.open(cacheDe(url))
  await cache.put(url.pathname, reponse)
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_COEUR)
      // Pages et fichiers de public/ : frais du serveur ; /assets/ (noms hachés) : le cache
      // HTTP suffit, inutile de retélécharger ce que la page vient de charger.
      await cache.addAll(
        MANIFESTE.coeur.map(
          (url) => new Request(url, { cache: url.startsWith('/assets/') ? 'default' : 'reload' }),
        ),
      )
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const noms = await caches.keys()
      await Promise.all(
        noms
          .filter((nom) => nom.startsWith('traversee-') && !CACHES_ACTUELS.includes(nom))
          .map((nom) => caches.delete(nom)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  const { type, valeur } = event.data ?? {}
  if (type === 'RESEAU_SIMULE' && ['normal', 'faible', 'coupe'].includes(valeur)) {
    event.waitUntil(ecrireReseau(valeur))
  }
})

async function navigation(requete) {
  try {
    const reponse = await Promise.race([
      viaReseau(requete),
      attendre(DELAI_NAVIGATION).then(() => {
        throw new Error('Réseau trop lent')
      }),
    ])
    if (reponse.ok) {
      // Toutes les pages de l'appli sont le même index.html (routage côté navigateur).
      const copie = reponse.clone()
      caches.open(CACHE_COEUR).then((cache) => cache.put('/index.html', copie))
    }
    return reponse
  } catch {
    const enregistree = (await caches.match('/index.html')) ?? (await caches.match('/'))
    return enregistree ?? Response.error()
  }
}

async function cacheDabord(requete, url) {
  const enregistree = await caches.match(url.pathname)
  if (enregistree) return enregistree
  const reponse = await viaReseau(requete)
  await garder(url, reponse.clone())
  return reponse
}

async function cachePuisMiseAJour(event, url) {
  const enregistree = await caches.match(url.pathname)
  const miseAJour = viaReseau(event.request).then(async (reponse) => {
    await garder(url, reponse.clone())
    return reponse
  })
  if (enregistree) {
    event.waitUntil(miseAJour.catch(() => {}))
    return enregistree
  }
  return miseAJour
}

async function sonde(requete) {
  // En « coupe », réponse immédiate marquée (pas d'échec réseau, donc pas d'erreur rouge
  // dans la console) ; sinon le vrai réseau, sans cache (ralenti en « faible »).
  if ((reseau ?? (await reseauPret)) === 'coupe') {
    return new Response('coupe', { headers: { 'X-Traversee-Reseau': 'coupe' } })
  }
  return viaReseau(new Request(requete, { cache: 'no-store' }))
}

async function autreSite(requete) {
  return viaReseau(requete)
}

const enErreur = (promesse) => promesse.catch(() => Response.error())

self.addEventListener('fetch', (event) => {
  const requete = event.request
  const url = new URL(requete.url)
  const memeSite = url.origin === self.location.origin

  if (memeSite && url.pathname === '/__sonde') {
    event.respondWith(enErreur(sonde(requete)))
    return
  }

  // Autres sites (Firestore…) et requêtes non-GET : intouchées en temps normal,
  // ralenties en « faible », bloquées en « coupe ».
  if (!memeSite || requete.method !== 'GET') {
    if (reseau === 'normal') return
    event.respondWith(enErreur(autreSite(requete)))
    return
  }

  if (requete.mode === 'navigate') {
    event.respondWith(navigation(requete))
    return
  }

  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(enErreur(cacheDabord(requete, url)))
    return
  }

  event.respondWith(enErreur(cachePuisMiseAJour(event, url)))
})
