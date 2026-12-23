import { drawEmoji, pickVariant } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'fall',
  count: 30,
  size: [9, 15],
  speed: [0.6, 1.4],
  sway: 0.7,
  spin: 0.01,
  colors: ['#f9a8d4'],
  draw: (ctx, { size, variant }) => {
    drawEmoji(ctx, pickVariant(['🥚', '🐣', '🌷'], variant), size)
  },
})
