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

export const TAU = Math.PI * 2

export function fillCircle(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
}

export function fillOval(ctx: Ctx, x: number, y: number, rx: number, ry: number, angle = 0): void {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU)
  ctx.fill()
}

export function strokeLine(ctx: Ctx, x1: number, y1: number, x2: number, y2: number): void {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

export function fillShape(ctx: Ctx, points: readonly (readonly [number, number])[], scale = 1): void {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x * scale, y * scale)
  ctx.closePath()
  ctx.fill()
}

/** Paints `alpha` as a mask and fills it with `color`, so any CSS colour can fade. */
function tinted(key: string, color: string, alpha: (g: Ctx) => CanvasGradient): HTMLCanvasElement {
  return sprite(`${key}:${color}`, 64, (g) => {
    g.fillStyle = alpha(g)
    g.fillRect(0, 0, 64, 64)
    g.globalCompositeOperation = 'source-in'
    g.fillStyle = color
    g.fillRect(0, 0, 64, 64)
  })
}

function fade(gradient: CanvasGradient, from: number, to: number): CanvasGradient {
  gradient.addColorStop(0, `rgba(0, 0, 0, ${from})`)
  gradient.addColorStop(1, `rgba(0, 0, 0, ${to})`)
  return gradient
}

/** A blurred disc of the given radius. */
export function drawSoft(ctx: Ctx, color: string, radius: number): void {
  const image = tinted('soft', color, (g) => fade(g.createRadialGradient(32, 32, 0, 32, 32, 32), 1, 0))
  ctx.drawImage(image, -radius, -radius, radius * 2, radius * 2)
}

/** A thin film, more solid towards the rim. */
export function drawFilm(ctx: Ctx, color: string, radius: number): void {
  const image = tinted('film', color, (g) => fade(g.createRadialGradient(32, 32, 0, 32, 32, 32), 0.05, 0.45))
  ctx.save()
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, TAU)
  ctx.clip()
  ctx.drawImage(image, -radius, -radius, radius * 2, radius * 2)
  ctx.restore()
}

/** A line that is solid at the bottom and fades out upwards. */
export function drawStreak(ctx: Ctx, color: string, width: number, top: number, bottom: number): void {
  const image = tinted('streak', color, (g) => fade(g.createLinearGradient(0, 0, 0, 64), 0, 1))
  ctx.drawImage(image, -width / 2, top, width, bottom - top)
}

export function drawRainbowRing(ctx: Ctx, radius: number): void {
  const image = sprite('rainbow', 96, (g) => {
    const colors = ['#ff7ab6', '#ffd166', '#5eead4', '#60a5fa', '#c084fc', '#ff7ab6']
    const gradient = g.createConicGradient(0, 48, 48)
    colors.forEach((color, index) => {
      gradient.addColorStop(index / (colors.length - 1), color)
    })
    g.strokeStyle = gradient
    g.lineWidth = 4
    g.beginPath()
    g.arc(48, 48, 45, 0, TAU)
    g.stroke()
  })
  const side = radius * (96 / 45)
  ctx.drawImage(image, -side / 2, -side / 2, side, side)
}

export function heartPath(ctx: Ctx, r: number): void {
  ctx.beginPath()
  ctx.moveTo(0, r * 0.9)
  ctx.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.8, -r * 1.2, 0, -r * 0.4)
  ctx.bezierCurveTo(r * 0.8, -r * 1.2, r * 1.5, -r * 0.1, 0, r * 0.9)
}
