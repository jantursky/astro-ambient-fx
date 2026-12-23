import { describe, expect, it } from 'vitest'

import { defineAmbient } from '../src/config.js'
import { previewRules } from '../src/preview.js'

const config = defineAmbient({ rules: [{ effect: 'snow', on: '12-24', density: 0.5, pointer: 'repel' }] })
const known = new Set(['snow', 'hearts'])
const run = (query: string) => previewRules(config, config.rules, new URLSearchParams(query), known)

describe('preview parameters', () => {
  it('leaves the rules of today alone without parameters', () => {
    expect(run('')).toEqual(config.rules)
  })

  it('replaces them with the named effects, stacked, keeping configured settings', () => {
    const rules = run('fx=hearts,snow,hearts')
    expect(rules.map((rule) => rule.effect)).toEqual(['hearts', 'snow'])
    expect(rules[1]).toMatchObject({ density: 0.5, pointer: 'repel' })
  })

  it('overrides the pointer mode', () => {
    expect(run('fxpointer=follow')[0]?.pointer).toBe('follow')
    expect(run('fx=hearts&fxpointer=none')[0]?.pointer).toBe('none')
  })

  it('ignores unknown names and modes', () => {
    expect(run('fx=sleet&fxpointer=swirl')).toEqual(config.rules)
  })
})
