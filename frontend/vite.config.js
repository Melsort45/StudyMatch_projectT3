import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    // Sends frontend /api calls to Express at port 3000 during Vite development.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
