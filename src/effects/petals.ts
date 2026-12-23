import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'fall',
  count: 60,
  size: [5, 11],
  speed: [0.6, 1.5],
  wind: [0.2, 1.2],
  sway: 1,
  spin: 0.03,
  tumble: true,
  opacity: [0.7, 1],
  colors: ['#ffc2d1', '#ff9ebb', '#ffb3c6'],
  draw(ctx, { size: r, color }) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.bezierCurveTo(r, -r * 0.6, r * 0.7, r * 0.7, 0, r)
    ctx.bezierCurveTo(-r * 0.7, r * 0.7, -r, -r * 0.6, 0, -r)
    ctx.fill()
  },
})
