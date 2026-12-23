// Installs the packed tarball into an empty Astro project and builds it.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const dir = mkdtempSync(join(tmpdir(), 'ambient-pack-'))
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: 'pipe', encoding: 'utf8' })
const write = (file, text) => writeFileSync(join(dir, file), text)

try {
  run('npm', ['run', 'build'], root)
  const [{ filename, files }] = JSON.parse(run('npm', ['pack', '--json', '--pack-destination', dir], root))
  const stray = files
    .map((f) => f.path)
    .filter((p) => !/^(dist|components)\/|^(package\.json|README\.md|LICENSE|CHANGELOG\.md)$/.test(p))
  if (stray.length) throw new Error(`unexpected files in the package: ${stray.join(', ')}`)

  write('package.json', JSON.stringify({ name: 'consumer', private: true, type: 'module' }))
  write(
    'astro.config.mjs',
    `import ambient from 'astro-ambient-fx/integration'\nexport default { integrations: [ambient()] }\n`,
  )
  write(
    'ambient.config.ts',
    `import { defineAmbient } from 'astro-ambient-fx'\nexport default defineAmbient({ rules: [{ effect: 'snow', on: '12-24' }] })\n`,
  )
  mkdirSync(join(dir, 'src/pages'), { recursive: true })
  write(
    'src/pages/index.astro',
    `---\nimport Ambient from 'astro-ambient-fx/Ambient.astro'\n---\n<html><body><Ambient /></body></html>\n`,
  )

  run('npm', ['install', '--no-audit', '--no-fund', `./${filename}`, 'astro'], dir)
  run('npx', ['astro', 'build'], dir)
  if (!readFileSync(join(dir, 'dist/index.html'), 'utf8').includes('<ambient-fx')) throw new Error('component missing')

  // A wrong date must stop the build and say which rule it is.
  write(
    'ambient.config.ts',
    `import { defineAmbient } from 'astro-ambient-fx'\nexport default defineAmbient({ rules: [{ effect: 'snow', on: '02-30' }] })\n`,
  )
  let output = ''
  try {
    run('npx', ['astro', 'build'], dir)
  } catch (error) {
    output = `${error.stdout}${error.stderr}`
  }
  if (!output.includes('invalid date "02-30"')) throw new Error('an invalid date did not fail the build clearly')
  console.log('pack test passed')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
