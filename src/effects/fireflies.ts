import { drawGlow, drawSoft, fillCircle, TAU } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'float',
  count: 40,
  size: [6, 14],
  speed: [0.2, 0.7],
  twinkle: true,
  opacity: [0.5, 1],
  colors: ['#facc15', '#a3e635'],
  draw: drawGlow,
  styles: {
    halo: {
      draw: (ctx, { size, color }) => {
        drawSoft(ctx, color, size * 2.4)
        ctx.fillStyle = '#fffbe6'
        fillCircle(ctx, 0, 0, size * 0.22)
      },
    },
    trail: {
      speed: [0.5, 1.2],
      draw: (ctx, { size, color }) => {
        ctx.save()
        ctx.globalAlpha *= 0.35
        ctx.fillStyle = color
        for (let i = 1; i < 5; i++) fillCircle(ctx, -i * 4, i * 1.5, size * 0.3 * (1 - i / 6))
        ctx.restore()
        drawSoft(ctx, color, size * 1.4)
      },
    },
    ring: {
      count: 30,
      size: [4, 9],
      colors: ['#eab308', '#84cc16'],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = ctx.strokeStyle = color
        fillCircle(ctx, 0, 0, r * 0.35)
        ctx.lineWidth = 1
        ctx.globalAlpha *= 0.6
        ctx.beginPath()
        ctx.arc(0, 0, r, 0, TAU)
        ctx.stroke()
      },
    },
  },
})
