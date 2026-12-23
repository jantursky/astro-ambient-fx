import { drawEmoji, fillCircle, fillOval, pickVariant, strokeLine, TAU } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'fall',
  count: 30,
  size: [9, 15],
  speed: [0.6, 1.4],
  sway: 0.7,
  spin: 0.01,
  colors: ['#f9a8d4'],
  draw: (ctx, { size, variant }) => {
    drawEmoji(ctx, pickVariant(['🥚', '🐣', '🌷'], variant), size)
  },
  styles: {
    eggs: {
      size: [8, 14],
      colors: ['#f472b6', '#60a5fa', '#34d399', '#fbbf24', '#a78bfa'],
      draw: (ctx, { size: r, color, variant }) => {
        ctx.fillStyle = color
        fillOval(ctx, 0, 0, r * 0.75, r)
        ctx.strokeStyle = ctx.fillStyle = '#ffffff'
        ctx.lineWidth = r * 0.14
        if (variant < 0.5) {
          for (let i = 0; i < 6; i++) {
            const x = -r * 0.72 + i * r * 0.24
            const [from, to] = i % 2 ? [-r * 0.18, r * 0.12] : [r * 0.12, -r * 0.18]
            strokeLine(ctx, x, from, x + r * 0.24, to)
          }
        } else {
          for (const [x, y] of [
            [-0.3, -0.35],
            [0.3, -0.1],
            [-0.2, 0.3],
            [0.2, 0.55],
          ] as const) {
            fillCircle(ctx, x * r, y * r, r * 0.11)
          }
        }
      },
    },
    bunnies: {
      count: 22,
      colors: ['#d6a77a', '#c4b5fd', '#f9a8d4'],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        fillOval(ctx, -r * 0.3, -r * 0.75, r * 0.18, r * 0.6, -0.15)
        fillOval(ctx, r * 0.3, -r * 0.75, r * 0.18, r * 0.6, 0.15)
        fillCircle(ctx, 0, r * 0.15, r * 0.6)
        ctx.fillStyle = '#3f2d20'
        fillCircle(ctx, -r * 0.22, r * 0.05, r * 0.08)
        fillCircle(ctx, r * 0.22, r * 0.05, r * 0.08)
        ctx.fillStyle = '#fb7185'
        fillCircle(ctx, 0, r * 0.28, r * 0.09)
      },
    },
    flowers: {
      size: [7, 13],
      spin: 0.02,
      colors: ['#f9a8d4', '#fde047', '#93c5fd', '#ffffff'],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)'
        ctx.lineWidth = 1
        for (let i = 0; i < 6; i++) {
          ctx.save()
          ctx.rotate((i * TAU) / 6)
          fillOval(ctx, 0, -r * 0.6, r * 0.3, r * 0.55)
          ctx.stroke()
          ctx.restore()
        }
        ctx.fillStyle = '#f59e0b'
        fillCircle(ctx, 0, 0, r * 0.28)
      },
    },
  },
})
