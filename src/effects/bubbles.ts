import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'rise',
  count: 40,
  size: [6, 22],
  speed: [0.5, 1.5],
  sway: 0.5,
  opacity: [0.5, 0.9],
  colors: ['#38bdf8', '#a78bfa'],
  draw(ctx, { size, color }) {
    ctx.strokeStyle = ctx.fillStyle = color
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(0, 0, size, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(-size * 0.35, -size * 0.35, size * 0.18, 0, Math.PI * 2)
    ctx.fill()
  },
})
