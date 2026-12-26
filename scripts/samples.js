// Type-checks the code samples of the README, the docs and llms.txt against the built package.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { steps } from '../example/src/lib/steps.ts'

const root = new URL('..', import.meta.url).pathname
const dir = join(root, 'node_modules/.cache/samples')
const read = (file) => readFileSync(join(root, file), 'utf8')

const samples = []
const files = ['README.md', ...readdirSync(join(root, 'docs/docs')).map((name) => `docs/docs/${name}`)]
for (const file of files.filter((name) => /\.mdx?$/.test(name))) {
  // "How it works" quotes the source, which tests/readme.test.ts checks.
  const text = read(file).replace(/\n## How it works\n[\s\S]*?(?=\n## )/, '\n')
  const blocks = [...text.matchAll(/```(ts|astro)\n([\s\S]*?)```/g)]
  blocks.forEach(([, lang, code], index) => samples.push({ name: `${file} #${index + 1}`, lang, code }))
}
for (const { title, lang, code } of steps) {
  if (lang === 'ts' || lang === 'astro') samples.push({ name: `llms.txt "${title}"`, lang, code })
}

/** A sample as a module: the front matter of `.astro`, or a lone rule wrapped in a calendar. */
function moduleOf({ lang, code }) {
  if (lang === 'astro') return `${/^---\n([\s\S]*?)^---/m.exec(code)?.[1] ?? ''}\nexport {}\n`
  if (!code.startsWith('{ effect:')) return code
  return `import { defineAmbient } from 'astro-ambient-fx'\nexport default defineAmbient({ rules: [${code}] })\n`
}

rmSync(dir, { recursive: true, force: true })
mkdirSync(dir, { recursive: true })
samples.forEach((sample, index) => writeFileSync(join(dir, `sample${index}.ts`), moduleOf(sample)))
writeFileSync(
  join(dir, 'astro-files.d.ts'),
  `declare module '*.astro' {\n  const component: unknown\n  export default component\n}\n`,
)
writeFileSync(
  join(dir, 'tsconfig.json'),
  JSON.stringify({
    compilerOptions: {
      target: 'ES2022',
      lib: ['ES2022', 'DOM'],
      module: 'ESNext',
      moduleResolution: 'Bundler',
      moduleDetection: 'force',
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      types: ['astro/client'],
    },
    include: ['*.ts'],
  }),
)

try {
  execFileSync(join(root, 'node_modules/.bin/tsc'), ['-p', dir], { cwd: root, stdio: 'pipe', encoding: 'utf8' })
  console.log(`${samples.length} code samples type-check`)
} catch (error) {
  const output = `${error.stdout}${error.stderr}`
  console.error(output.replace(/[^\n(]*sample(\d+)\.ts/g, (_, index) => samples[Number(index)].name))
  process.exitCode = 1
}
