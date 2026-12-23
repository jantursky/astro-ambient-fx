import { drawDot, drawSoft, fillShape, strokeLine } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'fall',
  count: 320,
  size: [1, 3.5],
  speed: [2.5, 5],
  wind: [2, 5],
  sway: 0.8,
  opacity: [0.4, 0.9],
  colors: ['#ffffff', '#cbd5e1', '#93c5fd'],
  draw: drawDot,
  styles: {
    streaks: {
      size: [3, 10],
      colors: ['#cbd5e1', '#93c5fd', '#60a5fa'],
      draw: (ctx, { size: r, color }) => {
        ctx.strokeStyle = color
        ctx.lineWidth = 1.2
        strokeLine(ctx, -r, -r * 0.7, r, r * 0.7)
      },
    },
    fog: {
      count: 190,
      size: [1, 12],
      opacity: [0.2, 0.7],
      draw: (ctx, info) => {
        if (info.size > 8) drawSoft(ctx, info.color, info.size * 2.6)
        else drawDot(ctx, { ...info, size: info.size * 0.4 })
      },
    },
    shards: {
      count: 220,
      size: [2, 6],
      spin: 0.2,
      colors: ['#e0f2fe', '#93c5fd', '#60a5fa'],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        fillShape(
          ctx,
          [
            [0, -1],
            [0.5, 0],
            [0, 1],
            [-0.5, 0],
          ],
          r,
        )
      },
    },
  },
})
