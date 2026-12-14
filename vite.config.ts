import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Chemins relatifs : le bundle fonctionne aussi bien en local (racine)
  // que sur GitHub Pages sous /deportal-demo/.
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
  },
})
