import { drawDot } from './shapes.js'
import { defineEffect } from './types.js'

export default defineEffect({
  motion: 'burst',
  count: 70,
  size: [1.5, 3],
  speed: [2, 6],
  colors: ['#ff4d6d', '#ffb703', '#06d6a0', '#4cc9f0', '#9b5de5'],
  draw: drawDot,
})
