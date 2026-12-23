import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'rise',
  count: 45,
  size: [6, 15],
  speed: [0.5, 1.4],
  sway: 0.6,
  spin: 0.005,
  opacity: [0.6, 1],
  colors: ['#ff4d6d', '#ff8fa3', '#c9184a'],
  draw(ctx, { size: r, color }) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, r * 0.9)
    ctx.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.8, -r * 1.2, 0, -r * 0.4)
    ctx.bezierCurveTo(r * 0.8, -r * 1.2, r * 1.5, -r * 0.1, 0, r * 0.9)
    ctx.fill()
  },
})
