import { fillOval, heartPath } from './shapes.js'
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
    heartPath(ctx, r)
    ctx.fill()
  },
  styles: {
    outline: {
      size: [7, 17],
      draw: (ctx, { size, color, variant }) => {
        heartPath(ctx, size)
        ctx.strokeStyle = ctx.fillStyle = color
        ctx.lineWidth = 2
        if (variant < 0.7) ctx.stroke()
        else ctx.fill()
      },
    },
    glossy: {
      size: [8, 17],
      draw: (ctx, { size: r, color }) => {
        heartPath(ctx, r)
        ctx.fillStyle = color
        ctx.fill()
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'
        fillOval(ctx, -r * 0.55, -r * 0.45, r * 0.18, r * 0.3, 0.8)
      },
    },
    pairs: {
      count: 30,
      size: [7, 13],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        heartPath(ctx, r)
        ctx.fill()
        ctx.translate(r * 1.1, r * 0.5)
        ctx.rotate(0.35)
        heartPath(ctx, r * 0.55)
        ctx.fill()
      },
    },
  },
})
