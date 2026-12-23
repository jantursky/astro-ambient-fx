import { describe, expect, it } from 'vitest'

import { palettes, saturate } from '../src/colors.js'

describe('saturate', () => {
  it('leaves a colour alone at 1', () => {
    expect(saturate('#ff5d01', 1)).toBe('#ff5d01')
  })

  it('turns grey at 0 and clamps above 1', () => {
    expect(saturate('#ff0000', 0)).toBe('#808080')
    expect(saturate('#c06060', 3)).toBe('#ff0000')
  })

  it('reads short hex and ignores other notations', () => {
    expect(saturate('#f00', 0)).toBe('#808080')
    expect(saturate('rebeccapurple', 0)).toBe('rebeccapurple')
  })

  it('offers palettes of hex colours', () => {
    for (const colors of Object.values(palettes)) {
      expect(colors.every((color) => /^#[\da-f]{6}$/.test(color))).toBe(true)
    }
  })
})
