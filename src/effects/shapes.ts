import type { DrawInfo } from './types.js'

type Ctx = CanvasRenderingContext2D

const sprites = new Map<string, HTMLCanvasElement>()

function sprite(key: string, size: number, paint: (g: Ctx) => void): HTMLCanvasElement {
  let canvas = sprites.get(key)
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const g = canvas.getContext('2d')
    if (g) paint(g)
    sprites.set(key, canvas)
  }
  return canvas
}

export function pickVariant<T>(list: readonly [T, ...T[]], variant: number): T {
  return list[Math.floor(variant * list.length)] ?? list[0]
}

export function drawEmoji(ctx: Ctx, char: string, size: number): void {
  const image = sprite(`emoji:${char}`, 96, (g) => {
    g.font = "72px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(char, 48, 52)
  })
  ctx.drawImage(image, -size * 1.3, -size * 1.3, size * 2.6, size * 2.6)
}

export function drawGlow(ctx: Ctx, { size, color }: DrawInfo): void {
  const image = sprite(`glow:${color}`, 64, (g) => {
    g.fillStyle = g.shadowColor = color
    g.shadowBlur = 16
    g.beginPath()
    g.arc(32, 32, 9, 0, Math.PI * 2)
    g.fill()
    g.fill()
  })
  ctx.drawImage(image, -size * 2, -size * 2, size * 4, size * 4)
}

export function drawDot(ctx: Ctx, { size, color }: DrawInfo): void {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(0, 0, size, 0, Math.PI * 2)
  ctx.fill()
}
