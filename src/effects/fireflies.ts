import { drawGlow } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'float',
  count: 40,
  size: [6, 14],
  speed: [0.2, 0.7],
  twinkle: true,
  opacity: [0.5, 1],
  colors: ['#facc15', '#a3e635'],
  draw: drawGlow,
})
