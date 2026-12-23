import { fillCircle, fillShape } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'fall',
  count: 140,
  size: [4, 8],
  speed: [1.2, 3],
  wind: [-0.5, 0.5],
  sway: 1,
  spin: 0.08,
  tumble: true,
  colors: ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5'],
  draw(ctx, { size, color }) {
    ctx.fillStyle = color
    ctx.fillRect(-size, -size * 0.6, size * 2, size * 1.2)
  },
  styles: {
    shapes: {
      draw: (ctx, { size: r, color, variant }) => {
        ctx.fillStyle = color
        if (variant < 0.33) fillCircle(ctx, 0, 0, r * 0.7)
        else if (variant < 0.66)
          fillShape(
            ctx,
            [
              [0, -1],
              [1, 0.7],
              [-1, 0.7],
            ],
            r,
          )
        else ctx.fillRect(-r, -r * 0.35, r * 2, r * 0.7)
      },
    },
    streamers: {
      count: 90,
      size: [6, 13],
      spin: 0.04,
      draw: (ctx, { size: r, color }) => {
        ctx.strokeStyle = color
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(-r, 0)
        ctx.bezierCurveTo(-r / 2, -r, 0, r, r / 2, 0)
        ctx.quadraticCurveTo(r * 0.8, -r / 2, r, 0)
        ctx.stroke()
      },
    },
    foil: {
      colors: ['#ffd700', '#f2a900', '#e8c547', '#c9971c'],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        ctx.fillRect(-r, -r * 0.6, r * 2, r * 1.2)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
        fillShape(
          ctx,
          [
            [-0.4, -0.6],
            [0.3, -0.6],
            [-0.1, 0.6],
            [-0.8, 0.6],
          ],
          r,
        )
      },
    },
  },
})
