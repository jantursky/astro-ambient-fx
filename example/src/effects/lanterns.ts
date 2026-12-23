import { defineEffect } from 'astro-ambient-fx'

/** A custom effect: paper lanterns that float up. */
export default defineEffect({
  motion: 'rise',
  count: 16,
  size: [9, 16],
  speed: [0.4, 0.9],
  sway: 0.3,
  colors: ['#fd4b38', '#ffd80c'],
  draw(ctx, { size, color }) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(-size * 0.7, -size, size * 1.4, size * 2, size * 0.6)
    ctx.fill()
    ctx.fillStyle = '#000000'
    ctx.fillRect(-size * 0.35, -size * 1.2, size * 0.7, size * 0.2)
    ctx.fillRect(-size * 0.35, size, size * 0.7, size * 0.2)
  },
})
