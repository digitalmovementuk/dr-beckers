import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/dr-beckers/homepage-prototype-v1/',
  plugins: [react()],
  server: {
    port: 4273,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:4274',
    },
  },
})
