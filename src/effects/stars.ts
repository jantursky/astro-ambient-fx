import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'float',
  count: 70,
  size: [2, 6],
  speed: [0.05, 0.2],
  spin: 0.005,
  twinkle: true,
  opacity: [0.3, 1],
  colors: ['#fbbf24', '#fde68a'],
  draw(ctx, { size, color }) {
    ctx.fillStyle = color
    ctx.beginPath()
    for (let i = 0; i < 10; i++) {
      const angle = (i * Math.PI) / 5 - Math.PI / 2
      const radius = i % 2 ? size * 0.45 : size
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
    }
    ctx.fill()
  },
})
