import { drawDot, drawSoft, strokeLine, TAU } from './shapes.js'
import { defineEffect, type DrawInfo } from './types.js'

function crystal(ctx: CanvasRenderingContext2D, { size: r, color }: DrawInfo): void {
  ctx.strokeStyle = color
  ctx.lineWidth = Math.max(1, r / 7)
  for (let i = 0; i < 6; i++) {
    ctx.save()
    ctx.rotate((i * TAU) / 6)
    strokeLine(ctx, 0, 0, 0, -r * 1.5)
    strokeLine(ctx, 0, -r * 0.8, r * 0.45, -r * 1.2)
    strokeLine(ctx, 0, -r * 0.8, -r * 0.45, -r * 1.2)
    ctx.restore()
  }
}

export default defineEffect({
  motion: 'fall',
  count: 130,
  size: [1.5, 6],
  speed: [0.5, 1.6],
  wind: [-0.3, 0.6],
  sway: 0.4,
  spin: 0.01,
  opacity: [0.5, 1],
  colors: ['#ffffff', '#bfdbfe', '#93c5fd'],
  draw(ctx, info) {
    const { size, color, variant } = info
    if (variant < 0.66) {
      drawDot(ctx, info)
      return
    }
    ctx.strokeStyle = color
    ctx.lineWidth = Math.max(1, size / 5)
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(angle) * size * 1.4, Math.sin(angle) * size * 1.4)
    }
    ctx.stroke()
  },
  styles: {
    crystals: { count: 70, size: [3, 9], spin: 0.015, colors: ['#e0f2fe', '#93c5fd', '#60a5fa'], draw: crystal },
    bokeh: {
      count: 80,
      size: [2, 9],
      opacity: [0.35, 0.8],
      draw: (ctx, { size, color }) => {
        drawSoft(ctx, color, size * 1.8)
      },
    },
    depth: {
      count: 140,
      size: [1, 7],
      draw: (ctx, info) => {
        if (info.size > 5) drawSoft(ctx, info.color, info.size * 2)
        else if (info.size > 3.5) crystal(ctx, info)
        else drawDot(ctx, { ...info, size: info.size * 0.7 })
      },
    },
  },
})
