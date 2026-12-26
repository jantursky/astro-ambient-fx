/** How to add the library, shown on "How it works" and in llms.txt. */
export const steps = [
  {
    title: 'Install',
    file: 'Terminal',
    lang: 'bash',
    code: 'npm install astro-ambient-fx',
  },
  {
    title: 'Add the integration',
    file: 'astro.config.ts',
    lang: 'ts',
    code: `import { defineConfig } from 'astro/config'
import ambient from 'astro-ambient-fx/integration'

export default defineConfig({
  integrations: [ambient()],
})`,
  },
  {
    title: 'Write the calendar',
    file: 'ambient.config.ts',
    lang: 'ts',
    code: `import { defineAmbient } from 'astro-ambient-fx'

export default defineAmbient({
  timezone: 'Europe/Bratislava', // otherwise the visitor's local time
  rules: [
    { effect: 'snow', from: '12-01', to: '01-06', style: 'crystals', pointer: 'repel' },
    { effect: 'fireworks', on: '12-31', priority: 10, stack: true },
    { effect: 'hearts', from: '02-10', to: '02-15', style: 'glossy' },
    { effect: 'easter', easter: [-2, 1] }, // days around Easter
  ],
})`,
  },
  {
    title: 'Render it once in your layout',
    file: 'src/layouts/Layout.astro',
    lang: 'astro',
    code: `---
import { ClientRouter } from 'astro:transitions'
import Ambient from 'astro-ambient-fx/Ambient.astro'
---

<html lang="en">
  <head>
    <ClientRouter />
  </head>
  <body>
    <slot />
    <Ambient />
  </body>
</html>`,
  },
] as const
