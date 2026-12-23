import { describe, expect, it } from 'vitest'

import { defineAmbient } from '../src/config.js'
import { effects } from '../src/effects/index.js'
import { withStyle } from '../src/effects/style.js'
import { defineEffect } from '../src/effects/types.js'

describe('styles', () => {
  it('overrides only what the style sets', () => {
    const styled = withStyle(effects.snow, 'crystals')
    expect(styled.count).toBe(70)
    expect(styled.draw).not.toBe(effects.snow.draw)
    expect(styled.motion).toBe(effects.snow.motion)
    expect(styled.wind).toEqual(effects.snow.wind)
  })

  it('leaves the effect alone without a known name', () => {
    expect(withStyle(effects.snow, undefined)).toBe(effects.snow)
    expect(withStyle(effects.snow, 'toString')).toBe(effects.snow)
  })

  it('offers every built-in effect at least two looks besides its own', () => {
    for (const [name, effect] of Object.entries(effects)) {
      expect(Object.keys(effect.styles ?? {}).length, name).toBeGreaterThanOrEqual(2)
    }
  })

  it('accepts a known style in the config and names the choices for an unknown one', () => {
    expect(() => defineAmbient({ rules: [{ effect: 'balloons', on: '03-15', style: 'shine' }] })).not.toThrow()
    expect(() => defineAmbient({ rules: [{ effect: 'balloons', on: '03-15', style: 'striped' }] })).toThrow(
      'unknown style "striped", this effect has: shine, hearts',
    )
  })

  it('works for your own effects', () => {
    const plain = defineEffect({ ...effects.rain, styles: undefined })
    expect(() =>
      defineAmbient({ effects: { plain }, rules: [{ effect: 'plain', on: '03-01', style: 'trails' }] }),
    ).toThrow('this effect has: none')
  })
})
