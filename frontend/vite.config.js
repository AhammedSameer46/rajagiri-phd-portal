import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Forward API calls to Django in development, so the backend needs no CORS setup.
    proxy: { '/api': 'http://localhost:8000' },
  },
})
