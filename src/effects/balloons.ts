import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'rise',
  count: 18,
  size: [14, 24],
  speed: [0.8, 1.7],
  sway: 0.4,
  colors: ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5'],
  draw(ctx, { size: r, color }) {
    ctx.fillStyle = ctx.strokeStyle = color
    ctx.beginPath()
    ctx.ellipse(0, 0, r * 0.8, r, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, r)
    ctx.quadraticCurveTo(r * 0.4, r * 1.6, 0, r * 2.2)
    ctx.stroke()
  },
})
