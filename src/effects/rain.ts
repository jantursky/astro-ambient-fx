import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'fall',
  count: 220,
  size: [6, 12],
  speed: [9, 14],
  wind: [0.8, 1.4],
  opacity: [0.3, 0.7],
  colors: ['#60a5fa', '#3b82f6'],
  draw(ctx, { size, color }) {
    ctx.strokeStyle = color
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(0, -size)
    ctx.lineTo(0, size)
    ctx.stroke()
  },
})
