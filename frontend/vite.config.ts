import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Production build goes to ../build/frontend; Gradle packages it as Spring static resources.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: '../build/frontend',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
