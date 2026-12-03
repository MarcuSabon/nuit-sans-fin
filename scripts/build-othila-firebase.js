import { copyFile } from 'node:fs/promises'
import { build } from 'vite'

const source = '.firebase/othila-functions'
await build({
  configFile: false,
  build: {
    outDir: source,
    ssr: 'server/firebase-entry.js',
    rollupOptions: {
      external: ['firebase-functions/v2/https'],
      output: { entryFileNames: 'index.js' },
    },
  },
})
await Promise.all([
  copyFile('dist/index.html', `${source}/index.html`),
  copyFile('server/firebase-package.json', `${source}/package.json`),
])
