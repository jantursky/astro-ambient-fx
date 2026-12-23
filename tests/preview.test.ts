import { describe, expect, it } from 'vitest'

import { defineAmbient } from '../src/config.js'
import { effects } from '../src/effects/index.js'
import { previewRules } from '../src/preview.js'

const config = defineAmbient({ rules: [{ effect: 'snow', on: '12-24', density: 0.5, pointer: 'repel' }] })
const catalog = { snow: effects.snow, hearts: effects.hearts }
const run = (query: string) => previewRules(config, config.rules, new URLSearchParams(query), catalog)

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

  it('changes the look', () => {
    expect(run('fxpalette=gold&fxintensity=0.5&fxopacity=0.3')[0]).toMatchObject({
      colors: expect.arrayContaining(['#ffd700']) as string[],
      intensity: 0.5,
      opacity: 0.3,
    })
    expect(run('fxpalette=nope&fxintensity=9&fxopacity=')).toEqual(config.rules)
  })

  it('changes how strong an effect is', () => {
    expect(run('fxdensity=2')[0]?.density).toBe(2)
    expect(run('fxdensity=50')[0]?.density).toBe(0.5)
  })

  it('gives each effect the first of the styles it has', () => {
    const rules = run('fx=snow,hearts&fxstyle=glossy,crystals')
    expect(rules.map((rule) => rule.style)).toEqual(['crystals', 'glossy'])
    expect(run('fxstyle=sleet')).toEqual(config.rules)
  })

  it('ignores unknown names and modes', () => {
    expect(run('fx=sleet&fxpointer=swirl')).toEqual(config.rules)
  })
})
