import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import offline from './offline-plugin'
import contentInfo from './content-plugin'

export default defineConfig({
  plugins: [react(), contentInfo(), offline()],
  server: {
    host: '0.0.0.0',
    port: 5173
  }
})
