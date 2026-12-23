import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const flat = (code: string) => code.replace(/\s+/g, ' ').trim()

describe('README "How it works"', () => {
  const section = read('README.md').split('## How it works')[1]?.split('\n## ')[0] ?? ''
  const snippets = [...section.matchAll(/```ts\n([\s\S]*?)```/g)].map((match) => match[1] ?? '')
  const source = flat(read('src/schedule.ts') + read('src/sim/particle.ts'))

  it('quotes the source as it is', () => {
    expect(snippets).toHaveLength(3)
    for (const snippet of snippets) expect(source).toContain(flat(snippet))
  })
})

describe('setup prompt', () => {
  const prompt = (file: string) => /```text\n([\s\S]*?)```/.exec(read(file))?.[1]

  it('is the same in the README and the docs', () => {
    expect(prompt('README.md')).toContain('astro-ambient-fx')
    expect(prompt('docs/docs/getting-started.mdx')).toBe(prompt('README.md'))
  })
})
