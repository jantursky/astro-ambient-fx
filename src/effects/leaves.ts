import { defineEffect } from './types.js'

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
})
