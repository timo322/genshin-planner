import { cloudflare } from '@cloudflare/vite-plugin'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The Cloudflare plugin runs worker/index.ts in workerd during `vite dev`,
// so /api/* behaves locally as it will in production.
export default defineConfig({
  plugins: [react(), cloudflare()],
})
