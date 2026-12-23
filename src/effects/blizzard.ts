import { drawDot } from './shapes.js'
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
})
