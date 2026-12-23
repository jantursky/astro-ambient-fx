import { drawSoft, fillCircle, strokeLine } from './shapes.js'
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
  styles: {
    sparkle: {
      size: [3, 10],
      spin: 0,
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.moveTo(0, -r)
        ctx.quadraticCurveTo(0, 0, r, 0)
        ctx.quadraticCurveTo(0, 0, 0, r)
        ctx.quadraticCurveTo(0, 0, -r, 0)
        ctx.quadraticCurveTo(0, 0, 0, -r)
        ctx.fill()
      },
    },
    cross: {
      size: [2, 7],
      spin: 0,
      draw: (ctx, { size: r, color }) => {
        drawSoft(ctx, color, r * 1.4)
        ctx.strokeStyle = color
        ctx.lineWidth = 0.8
        strokeLine(ctx, -r * 2.2, 0, r * 2.2, 0)
        strokeLine(ctx, 0, -r * 2.2, 0, r * 2.2)
      },
    },
    constellation: {
      count: 24,
      size: [8, 16],
      spin: 0.001,
      opacity: [0.6, 1],
      colors: ['#f59e0b', '#fbbf24'],
      draw: (ctx, { size: r, color, variant }) => {
        const points = [
          [-r, r * 0.4],
          [-r * 0.2, -r * variant],
          [r * 0.5, r * 0.2],
          [r, -r * 0.7],
        ] as const
        ctx.strokeStyle = ctx.fillStyle = color
        ctx.lineWidth = 0.8
        ctx.save()
        ctx.globalAlpha *= 0.5
        ctx.beginPath()
        for (const [x, y] of points) ctx.lineTo(x, y)
        ctx.stroke()
        ctx.restore()
        for (const [x, y] of points) fillCircle(ctx, x, y, 1.8)
      },
    },
  },
})
