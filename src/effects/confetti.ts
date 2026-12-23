import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'fall',
  count: 140,
  size: [4, 8],
  speed: [1.2, 3],
  wind: [-0.5, 0.5],
  sway: 1,
  spin: 0.08,
  tumble: true,
  colors: ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5'],
  draw(ctx, { size, color }) {
    ctx.fillStyle = color
    ctx.fillRect(-size, -size * 0.6, size * 2, size * 1.2)
  },
})
