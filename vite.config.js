import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import offline from './offline-plugin'

export default defineConfig({
  plugins: [react(), offline()],
  server: {
    host: '0.0.0.0',
    port: 5173
  }
})
