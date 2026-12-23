import type { AstroIntegration } from 'astro'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const VIRTUAL = 'virtual:astro-ambient-fx/config'
const RESOLVED = `\0${VIRTUAL}`

export interface IntegrationOptions {
  /** Path to the config file, relative to the project root. Default `ambient.config.ts`. */
  config?: string
}

/** Makes `ambient.config.ts` available to `<Ambient />`. */
export default function ambient({ config = 'ambient.config.ts' }: IntegrationOptions = {}): AstroIntegration {
  return {
    name: 'astro-ambient-fx',
    hooks: {
      'astro:config:setup': ({ config: astro, updateConfig, addWatchFile }) => {
        const file = new URL(config, astro.root)
        const path = fileURLToPath(file)
        if (!existsSync(path)) {
          throw new Error(`[astro-ambient-fx] config file not found: ${path}`)
        }
        addWatchFile(file)
        updateConfig({
          vite: {
            // The component imports a virtual module, so Vite has to process the package.
            ssr: { noExternal: ['astro-ambient-fx'] },
            plugins: [
              {
                name: 'astro-ambient-fx:config',
                resolveId: (id: string) => (id === VIRTUAL ? RESOLVED : undefined),
                load: (id: string) => (id === RESOLVED ? `export { default } from ${JSON.stringify(path)}` : undefined),
              },
            ],
          },
        })
      },
    },
  }
}
