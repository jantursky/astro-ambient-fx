import { fillShape, strokeLine } from './shapes.js'
import { defineEffect } from './types.js'

const MAPLE = [
  [0, -1.2],
  [0.25, -0.55],
  [0.65, -0.75],
  [0.55, -0.2],
  [1.2, -0.3],
  [0.75, 0.2],
  [0.95, 0.5],
  [0.15, 0.4],
  [0, 0.7],
  [-0.15, 0.4],
  [-0.95, 0.5],
  [-0.75, 0.2],
  [-1.2, -0.3],
  [-0.55, -0.2],
  [-0.65, -0.75],
  [-0.25, -0.55],
] as const

export default defineEffect({
  motion: 'fall',
  count: 45,
  size: [8, 15],
  speed: [0.8, 1.8],
  wind: [-0.4, 1],
  sway: 1.3,
  spin: 0.03,
  tumble: true,
  colors: ['#d97706', '#b45309', '#dc2626', '#ca8a04'],
  draw(ctx, { size: r, color }) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.quadraticCurveTo(r, 0, 0, r)
    ctx.quadraticCurveTo(-r, 0, 0, -r)
    ctx.fill()
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, -r * 0.8)
    ctx.lineTo(0, r * 1.3)
    ctx.stroke()
  },
  styles: {
    maple: {
      size: [9, 16],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = ctx.strokeStyle = color
        fillShape(ctx, MAPLE, r)
        ctx.lineWidth = 1.5
        strokeLine(ctx, 0, r * 0.5, 0, r * 1.3)
      },
    },
    ginkgo: {
      size: [9, 15],
      colors: ['#facc15', '#eab308', '#d9a514'],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = ctx.strokeStyle = color
        ctx.beginPath()
        ctx.moveTo(0, r * 0.6)
        ctx.arc(0, r * 0.3, r * 1.2, Math.PI * 1.15, Math.PI * 1.85)
        ctx.closePath()
        ctx.fill()
        ctx.lineWidth = 1.5
        strokeLine(ctx, 0, r * 0.5, 0, r * 1.3)
      },
    },
    veined: {
      size: [9, 16],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.moveTo(0, -r)
        ctx.quadraticCurveTo(r, 0, 0, r)
        ctx.quadraticCurveTo(-r, 0, 0, -r)
        ctx.fill()
        ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
        ctx.beginPath()
        ctx.moveTo(0, -r)
        ctx.quadraticCurveTo(r, 0, 0, r)
        ctx.fill()
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
        ctx.lineWidth = 0.8
        strokeLine(ctx, 0, -r, 0, r * 1.3)
        for (const y of [-0.4, 0, 0.4]) {
          strokeLine(ctx, 0, y * r, r * 0.35, (y - 0.25) * r)
          strokeLine(ctx, 0, y * r, -r * 0.35, (y - 0.25) * r)
        }
      },
    },
  },
})
