// Plugin Vite maison (sans dépendance) : prépare le mode hors connexion de la traversée.
// Après le build, il écrit :
//  - dist/traversee-manifeste.json : la liste des fichiers du site, rangés en trois groupes ;
//  - dist/sw.js : le service worker (modèle scripts/sw-traversee.js précédé du manifeste).
//
// Groupes :
//  - coeur            : index.html, '/', JS et CSS de l'appli, fichiers de public/ → préchargés ;
//  - troisD           : code de three.js et de ses compagnons, modèles .glb → à la demande ;
//  - enLigneSeulement : code de Firebase → jamais préchargé (inutile sans réseau).
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const MODULES_3D = /node_modules[\\/](three|@react-three|camera-controls|troika[^\\/]*|maath)[\\/]/
const MODULES_FIREBASE = /node_modules[\\/](@firebase|firebase)[\\/]/
const RESERVES = new Set(['sw.js', 'traversee-manifeste.json'])

function fichiersDe(dossier) {
  if (!existsSync(dossier)) return []
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom)
    if (nom.startsWith('.')) return []
    return statSync(chemin).isDirectory() ? fichiersDe(chemin) : [chemin]
  })
}

const taille = (f) =>
  f.type === 'chunk'
    ? Buffer.byteLength(f.code)
    : typeof f.source === 'string'
      ? Buffer.byteLength(f.source)
      : f.source.byteLength

export default function traversee({ modele }) {
  let dossierPublic = null

  return {
    name: 'traversee-hors-connexion',
    apply: 'build',
    enforce: 'post',

    configResolved(config) {
      dossierPublic = config.publicDir || null
    },

    generateBundle(_options, bundle) {
      const coeur = ['/', '/index.html']
      const troisD = []
      const enLigneSeulement = []
      const octets = {}
      const empreinte = createHash('sha256')

      for (const [nom, fichier] of Object.entries(bundle)) {
        if (RESERVES.has(nom) || nom.endsWith('.map')) continue
        const url = `/${nom}`
        octets[url] = taille(fichier)
        empreinte.update(`${nom}:${octets[url]}\n`)
        if (nom === 'index.html') {
          octets['/'] = octets[url]
          if (fichier.type === 'asset') empreinte.update(fichier.source)
          continue
        }
        const modules = fichier.type === 'chunk' ? Object.keys(fichier.modules) : []
        if (nom.endsWith('.glb') || modules.some((id) => MODULES_3D.test(id))) troisD.push(url)
        else if (modules.some((id) => MODULES_FIREBASE.test(id))) enLigneSeulement.push(url)
        else coeur.push(url)
      }

      // Fichiers de public/ : copiés tels quels par Vite, absents du bundle.
      for (const chemin of fichiersDe(dossierPublic)) {
        const nom = relative(dossierPublic, chemin).split(sep).join('/')
        if (RESERVES.has(nom) || nom.endsWith('.md')) continue
        const url = `/${nom}`
        const contenu = readFileSync(chemin)
        octets[url] = contenu.byteLength
        empreinte.update(nom).update(contenu)
        ;(nom.endsWith('.glb') ? troisD : coeur).push(url)
      }

      const version = empreinte.digest('hex').slice(0, 12)
      const manifeste = { version, coeur, troisD, enLigneSeulement, octets }
      const json = JSON.stringify(manifeste)

      this.emitFile({ type: 'asset', fileName: 'traversee-manifeste.json', source: json })
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const MANIFESTE = ${json}\n\n${readFileSync(modele, 'utf8')}`,
      })
    },
  }
}
