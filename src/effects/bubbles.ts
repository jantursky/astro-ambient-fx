import { drawFilm, drawRainbowRing, fillCircle, fillOval, TAU } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'rise',
  count: 40,
  size: [6, 22],
  speed: [0.5, 1.5],
  sway: 0.5,
  opacity: [0.5, 0.9],
  colors: ['#38bdf8', '#a78bfa'],
  draw(ctx, { size, color }) {
    ctx.strokeStyle = ctx.fillStyle = color
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(0, 0, size, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(-size * 0.35, -size * 0.35, size * 0.18, 0, Math.PI * 2)
    ctx.fill()
  },
  styles: {
    rainbow: {
      draw: (ctx, { size: r }) => {
        drawRainbowRing(ctx, r)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
        fillOval(ctx, -r * 0.4, -r * 0.4, r * 0.14, r * 0.24, 0.8)
      },
    },
    soap: {
      draw: (ctx, { size: r, color }) => {
        drawFilm(ctx, color, r)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
        fillOval(ctx, -r * 0.4, -r * 0.4, r * 0.2, r * 0.12, -0.8)
        fillCircle(ctx, r * 0.35, r * 0.4, r * 0.07)
      },
    },
    champagne: {
      count: 130,
      size: [1.5, 5],
      speed: [1, 2.6],
      sway: 0.25,
      colors: ['#e9b949', '#f5d682'],
      draw: (ctx, { size: r, color }) => {
        ctx.strokeStyle = ctx.fillStyle = color
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(0, 0, r, 0, TAU)
        ctx.stroke()
        fillCircle(ctx, -r * 0.3, -r * 0.3, r * 0.25)
      },
    },
  },
})
