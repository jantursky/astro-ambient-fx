import { drawEmoji, fillOval, fillShape, pickVariant } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'float',
  count: 18,
  size: [10, 18],
  speed: [0.4, 1.2],
  colors: ['#ff7a00'],
  draw: (ctx, { size, variant }) => {
    drawEmoji(ctx, pickVariant(['🦇', '👻', '🎃'], variant), size)
  },
  styles: {
    bats: {
      colors: ['#6d28d9', '#4c1d95', '#7c3aed'],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.moveTo(0, -r * 0.3)
        for (const side of [1, -1]) {
          if (side === 1) {
            ctx.quadraticCurveTo(r * 0.7, -r, r * 1.6, -r * 0.4)
            ctx.quadraticCurveTo(r * 1.2, -r * 0.1, r * 1.1, r * 0.35)
            ctx.quadraticCurveTo(r * 0.7, 0, r * 0.45, r * 0.4)
            ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r * 0.5)
          } else {
            ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 0.45, r * 0.4)
            ctx.quadraticCurveTo(-r * 0.7, 0, -r * 1.1, r * 0.35)
            ctx.quadraticCurveTo(-r * 1.2, -r * 0.1, -r * 1.6, -r * 0.4)
            ctx.quadraticCurveTo(-r * 0.7, -r, 0, -r * 0.3)
          }
        }
        ctx.fill()
        fillShape(
          ctx,
          [
            [-0.25, -0.2],
            [-0.15, -0.6],
            [0, -0.3],
            [0.15, -0.6],
            [0.25, -0.2],
          ],
          r,
        )
      },
    },
    ghosts: {
      colors: ['#f8fafc'],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        ctx.strokeStyle = '#64748b'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(-r * 0.8, r)
        ctx.lineTo(-r * 0.8, -r * 0.2)
        ctx.arc(0, -r * 0.2, r * 0.8, Math.PI, 0)
        ctx.lineTo(r * 0.8, r)
        for (let i = 1; i <= 4; i++) {
          ctx.quadraticCurveTo(r * (0.8 - (i - 0.5) * 0.4), r * (i % 2 ? 0.65 : 1.25), r * (0.8 - i * 0.4), r)
        }
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#1e293b'
        fillOval(ctx, -r * 0.28, -r * 0.25, r * 0.11, r * 0.18)
        fillOval(ctx, r * 0.28, -r * 0.25, r * 0.11, r * 0.18)
      },
    },
    pumpkins: {
      colors: ['#f97316'],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        fillOval(ctx, -r * 0.4, 0, r * 0.6, r * 0.75)
        fillOval(ctx, r * 0.4, 0, r * 0.6, r * 0.75)
        fillOval(ctx, 0, 0, r * 0.55, r * 0.82)
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.ellipse(0, 0, r * 0.55, r * 0.82, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = '#3f6212'
        ctx.fillRect(-r * 0.1, -r * 1.1, r * 0.2, r * 0.35)
        ctx.fillStyle = '#1c1917'
        fillShape(
          ctx,
          [
            [-0.5, -0.1],
            [-0.3, -0.4],
            [-0.1, -0.1],
          ],
          r,
        )
        fillShape(
          ctx,
          [
            [0.5, -0.1],
            [0.3, -0.4],
            [0.1, -0.1],
          ],
          r,
        )
        fillShape(
          ctx,
          [
            [-0.55, 0.2],
            [-0.2, 0.35],
            [0, 0.22],
            [0.2, 0.35],
            [0.55, 0.2],
            [0.2, 0.58],
            [-0.2, 0.58],
          ],
          r,
        )
      },
    },
  },
})
