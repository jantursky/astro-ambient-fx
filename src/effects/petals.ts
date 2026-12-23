import { fillCircle, fillOval, TAU } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'fall',
  count: 60,
  size: [5, 11],
  speed: [0.6, 1.5],
  wind: [0.2, 1.2],
  sway: 1,
  spin: 0.03,
  tumble: true,
  opacity: [0.7, 1],
  colors: ['#ffc2d1', '#ff9ebb', '#ffb3c6'],
  draw(ctx, { size: r, color }) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.bezierCurveTo(r, -r * 0.6, r * 0.7, r * 0.7, 0, r)
    ctx.bezierCurveTo(-r * 0.7, r * 0.7, -r, -r * 0.6, 0, -r)
    ctx.fill()
  },
  styles: {
    sakura: {
      count: 35,
      size: [6, 12],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        for (let i = 0; i < 5; i++) {
          ctx.save()
          ctx.rotate((i * TAU) / 5)
          fillOval(ctx, 0, -r * 0.62, r * 0.42, r * 0.62)
          ctx.restore()
        }
        ctx.fillStyle = '#ffd166'
        fillCircle(ctx, 0, 0, r * 0.25)
      },
    },
    notched: {
      size: [6, 12],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.moveTo(0, r)
        ctx.bezierCurveTo(r * 1.2, r * 0.1, r * 0.8, -r * 1.2, 0, -r * 0.55)
        ctx.bezierCurveTo(-r * 0.8, -r * 1.2, -r * 1.2, r * 0.1, 0, r)
        ctx.fill()
      },
    },
    rose: {
      size: [7, 13],
      colors: ['#c9184a', '#e5383b', '#ff4d6d', '#a4133c'],
      draw: (ctx, { size: r, color }) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.moveTo(-r * 0.2, r)
        ctx.bezierCurveTo(r * 1.3, r * 0.6, r, -r, 0, -r * 0.8)
        ctx.bezierCurveTo(-r, -r * 0.7, -r, r * 0.4, -r * 0.2, r)
        ctx.fill()
      },
    },
  },
})
