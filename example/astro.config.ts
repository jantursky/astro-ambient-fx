import { defineConfig } from 'astro/config'
import ambient from 'astro-ambient-fx/integration'

export default defineConfig({
  site: 'https://astro-ambient-fx.vercel.app',
  integrations: [ambient()],
})
