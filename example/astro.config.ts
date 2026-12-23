import { defineConfig } from 'astro/config'
import ambient from 'astro-ambient-fx/integration'

export default defineConfig({
  integrations: [ambient()],
})
