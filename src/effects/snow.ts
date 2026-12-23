import { drawDot } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'fall',
  count: 130,
  size: [1.5, 6],
  speed: [0.5, 1.6],
  wind: [-0.3, 0.6],
  sway: 0.4,
  spin: 0.01,
  opacity: [0.5, 1],
  colors: ['#ffffff', '#bfdbfe', '#93c5fd'],
  draw(ctx, info) {
    const { size, color, variant } = info
    if (variant < 0.66) {
      drawDot(ctx, info)
      return
    }
    ctx.strokeStyle = color
    ctx.lineWidth = Math.max(1, size / 5)
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(angle) * size * 1.4, Math.sin(angle) * size * 1.4)
    }
    ctx.stroke()
  },
})
