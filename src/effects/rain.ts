import { drawStreak, fillOval } from './shapes.js'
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
  styles: {
    trails: {
      draw: (ctx, { size, color }) => {
        drawStreak(ctx, color, 1.8, -size * 1.8, size)
      },
    },
    drops: {
      count: 130,
      size: [3, 6],
      speed: [6, 9],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.moveTo(0, -r * 2)
        ctx.quadraticCurveTo(r, 0, 0, r * 0.8)
        ctx.quadraticCurveTo(-r, 0, 0, -r * 2)
        ctx.fill()
      },
    },
    drizzle: {
      count: 380,
      size: [1, 3],
      speed: [3, 5],
      draw: (ctx, { size, color }) => {
        ctx.fillStyle = color
        fillOval(ctx, 0, 0, 0.9, size * 1.6)
      },
    },
  },
})
