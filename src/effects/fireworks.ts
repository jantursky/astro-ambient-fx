import { drawDot, drawSoft, fillCircle, fillShape } from './shapes.js'
import { defineEffect } from './types.js'

const SPARKLE = [
  [0, -1],
  [0.21, -0.21],
  [1, 0],
  [0.21, 0.21],
  [0, 1],
  [-0.21, 0.21],
  [-1, 0],
  [-0.21, -0.21],
] as const

export default defineEffect({
  motion: 'burst',
  count: 70,
  size: [1.5, 3],
  speed: [2, 6],
  colors: ['#ff4d6d', '#ffb703', '#06d6a0', '#4cc9f0', '#9b5de5'],
  draw: drawDot,
  styles: {
    glow: {
      size: [2, 4],
      draw: (ctx, { size, color }) => {
        drawSoft(ctx, color, size * 2.6)
        ctx.fillStyle = '#ffffff'
        fillCircle(ctx, 0, 0, size * 0.5)
      },
    },
    sparkles: {
      count: 45,
      size: [3, 6],
      spin: 0.1,
      draw: (ctx, { size, color }) => {
        ctx.fillStyle = color
        fillShape(ctx, SPARKLE, size)
      },
    },
    ring: {
      count: 90,
      size: [1, 3],
      speed: [3.8, 4.2],
      draw: (ctx, { size, color, variant }) => {
        ctx.fillStyle = variant < 0.2 ? '#ffffff' : color
        fillCircle(ctx, 0, 0, size)
      },
    },
  },
})
