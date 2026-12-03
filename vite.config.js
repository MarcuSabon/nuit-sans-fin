import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import accueilTerminal from './server/accueil-terminal.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), accueilTerminal],
  // three.js + React Three Fiber pèsent ~980 kB, mais ne sont chargés qu'en vue 3D
  // (et Firebase ~560 kB seulement sur les pages qui l'utilisent) : seuil relevé en conséquence.
  build: { chunkSizeWarningLimit: 1000 },
})
