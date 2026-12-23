import { drawEmoji, pickVariant } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'float',
  count: 18,
  size: [10, 18],
  speed: [0.4, 1.2],
  colors: ['#ff7a00'],
  draw: (ctx, { size, variant }) => {
    drawEmoji(ctx, pickVariant(['🦇', '👻', '🎃'], variant), size)
  },
})
