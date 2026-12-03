import { copyFile, cp, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build } from 'vite'

const source = '.firebase/othila-functions'
const hosting = '.firebase/othila-hosting'
await build({
  configFile: false,
  build: {
    outDir: source,
    emptyOutDir: false,
    ssr: 'server/firebase-entry.js',
    rollupOptions: {
      external: ['firebase-functions/v2/https'],
      output: { entryFileNames: 'index.js' },
    },
  },
})
// Hosting sert un index statique avant les rewrites. Le shell HTML appartient à la fonction.
await rm(hosting, { recursive: true, force: true })
await Promise.all([
  copyFile('dist/index.html', `${source}/index.html`),
  copyFile('server/firebase-package.json', `${source}/package.json`),
  cp('dist', hosting, {
    recursive: true,
    filter: (fichier) => resolve(fichier) !== resolve('dist/index.html'),
  }),
])
