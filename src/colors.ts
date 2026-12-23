/** Ready-made sets of colours for the `palette` rule setting. */
export const palettes = {
  pastel: ['#ffc2d1', '#bde0fe', '#caffbf', '#fdffb6', '#d0bfff'],
  neon: ['#ff2bd6', '#00f0ff', '#39ff14', '#fff01f', '#ff6b00'],
  warm: ['#ff5d01', '#fd4b38', '#ffd80c', '#f59e0b', '#c9184a'],
  cool: ['#38bdf8', '#3b82f6', '#8a53ff', '#2dd4bf', '#a5b4fc'],
  gold: ['#ffd700', '#f2a900', '#ffefc7', '#b8860b'],
  mono: ['#ffffff', '#d4d4d8', '#a1a1aa', '#71717a'],
} satisfies Record<string, readonly string[]>

export type PaletteName = keyof typeof palettes

/**
 * Scales the saturation of a `#rgb` or `#rrggbb` colour: 0 is grey, 1 leaves it
 * as it is. Other colour notations are returned unchanged.
 */
export function saturate(color: string, amount: number): string {
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color)?.[1]
  if (!hex || amount === 1) return color
  const full = hex.length === 3 ? hex.replace(/./g, '$&$&') : hex
  const channels = [0, 2, 4].map((at) => Number.parseInt(full.slice(at, at + 2), 16))
  const grey = (Math.max(...channels) + Math.min(...channels)) / 2
  return `#${channels
    .map((value) => Math.round(Math.min(255, Math.max(0, grey + (value - grey) * amount))))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`
}
