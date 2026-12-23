import { fillOval, heartPath, TAU } from './shapes.js'
import { defineEffect, type DrawInfo } from './types.js'

function string(ctx: CanvasRenderingContext2D, top: number, r: number): void {
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, top)
  ctx.quadraticCurveTo(r * 0.4, r * 1.6, 0, r * 2.2)
  ctx.stroke()
}

function balloon(ctx: CanvasRenderingContext2D, { size: r, color }: DrawInfo): void {
  ctx.fillStyle = ctx.strokeStyle = color
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 0.8, r, 0, 0, TAU)
  ctx.fill()
  string(ctx, r, r)
}

export default defineEffect({
  motion: 'rise',
  count: 18,
  size: [14, 24],
  speed: [0.8, 1.7],
  sway: 0.4,
  colors: ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5'],
  draw: balloon,
  styles: {
    shine: {
      draw: (ctx, info) => {
        balloon(ctx, info)
        const r = info.size
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
        fillOval(ctx, -r * 0.32, -r * 0.4, r * 0.14, r * 0.32, 0.5)
      },
    },
    hearts: {
      draw: (ctx, { size: r, color }) => {
        heartPath(ctx, r)
        ctx.fillStyle = ctx.strokeStyle = color
        ctx.fill()
        string(ctx, r * 0.9, r)
      },
    },
  },
})
