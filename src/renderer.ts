import { palettes, saturate } from './colors.js'
import type { Rule } from './config.js'
import { withStyle } from './effects/style.js'
import type { Effect } from './effects/types.js'
import {
  createBurst,
  createParticle,
  rescale,
  screenFactor,
  stepParticle,
  type Particle,
  type Pointer,
} from './sim/particle.js'

export interface Layer {
  rule: Rule
  effect: Effect
}

interface State extends Layer {
  particles: Particle[]
  /** Frames until the next explosion. */
  cooldown: number
}

const MAX_PARTICLES = 900

/** Draws the layers on a canvas until `destroy()`. Pauses while the tab is hidden. */
export function createRenderer(canvas: HTMLCanvasElement, layers: readonly Layer[]) {
  const context = canvas.getContext('2d')
  if (!context) return { destroy: () => undefined }
  const ctx = context
  const random = Math.random
  const bounds = { width: 0, height: 0 }
  const states: State[] = layers.map(({ rule, effect }) => {
    const styled = withStyle(effect, rule.style)
    const colors = rule.colors ?? (rule.palette ? palettes[rule.palette] : styled.colors)
    return {
      rule,
      effect: {
        ...styled,
        colors: colors.map((color) => saturate(color, rule.intensity ?? 1)),
        size: rule.size ?? styled.size,
        speed: rule.speed ?? styled.speed,
      },
      particles: [],
      cooldown: 0,
    }
  })
  let pointer: { x: number; y: number } | null = null
  let frame = 0
  let last = 0

  function amount(state: State): number {
    const mobile = matchMedia('(max-width: 640px), (pointer: coarse)').matches
    return screenFactor(bounds, mobile) * (state.rule.density ?? 1)
  }

  function populate(state: State): void {
    if (state.effect.motion === 'burst') return
    const wanted = Math.min(MAX_PARTICLES, Math.round(state.effect.count * amount(state)))
    while (state.particles.length < wanted) state.particles.push(createParticle(state.effect, bounds, random))
    state.particles.length = wanted
  }

  function resize(): void {
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    const previous = { ...bounds }
    bounds.width = canvas.clientWidth || window.innerWidth
    bounds.height = canvas.clientHeight || window.innerHeight
    canvas.width = Math.round(bounds.width * ratio)
    canvas.height = Math.round(bounds.height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    for (const state of states) {
      rescale(state.particles, previous, bounds)
      populate(state)
    }
    // Resizing clears the canvas after this frame was drawn, so draw it again.
    paint()
  }

  function paint(): void {
    for (const state of states) {
      for (const p of state.particles) if (p.life > 0) draw(state, p)
    }
  }

  function launch(state: State, dt: number): void {
    if (state.effect.motion !== 'burst') return
    const rate = amount(state)
    if (rate === 0) return
    state.cooldown -= dt
    if (state.cooldown > 0) return
    state.cooldown = (30 + random() * 50) / rate
    const room = MAX_PARTICLES - state.particles.length
    state.particles.push(...createBurst(state.effect, bounds, random).slice(0, room))
  }

  function draw(state: State, p: Particle): void {
    let alpha = p.alpha
    if (p.life !== Infinity) alpha *= Math.max(0, Math.min(1, p.life / 25))
    else if (state.effect.twinkle) alpha *= 0.65 + 0.35 * Math.sin(p.phase * 2)
    ctx.save()
    ctx.globalAlpha = alpha * (state.rule.opacity ?? 1)
    ctx.translate(p.x, p.y)
    if (p.rotation) ctx.rotate(p.rotation)
    if (state.effect.tumble) ctx.scale(1, Math.cos(p.flip) || 0.05)
    state.effect.draw(ctx, p)
    ctx.restore()
  }

  function tick(now: number): void {
    const dt = Math.min(3, Math.max(0, (now - last) / (1000 / 60)))
    last = now
    ctx.clearRect(0, 0, bounds.width, bounds.height)
    for (const state of states) {
      const { rule } = state
      const active: Pointer | null =
        pointer && rule.pointer && rule.pointer !== 'none'
          ? {
              ...pointer,
              mode: rule.pointer,
              radius: rule.pointerRadius ?? 140,
              strength: rule.pointerStrength ?? 1,
            }
          : null
      launch(state, dt)
      for (const p of state.particles) {
        stepParticle(p, state.effect, active, bounds, dt)
        if (p.life > 0) draw(state, p)
      }
      if (state.effect.motion === 'burst') state.particles = state.particles.filter((p) => p.life > 0)
    }
    frame = requestAnimationFrame(tick)
  }

  function start(): void {
    cancelAnimationFrame(frame)
    if (document.hidden) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  const listeners = new AbortController()
  const options = { passive: true, signal: listeners.signal }
  // The canvas ignores pointer events, so listen on the window.
  const point = (x: number, y: number) => {
    const box = canvas.getBoundingClientRect()
    pointer = { x: x - box.left, y: y - box.top }
  }
  const release = () => (pointer = null)
  // A scrolling finger cancels its pointer events, so touch has its own listeners.
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') point(event.clientX, event.clientY)
  }
  const touch = (event: TouchEvent) => {
    const [finger] = event.touches
    if (finger) point(finger.clientX, finger.clientY)
    else release()
  }
  window.addEventListener('pointermove', move, options)
  window.addEventListener('pointerdown', move, options)
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) {
    window.addEventListener(type, touch, options)
  }
  document.documentElement.addEventListener('pointerleave', release, options)
  document.addEventListener('visibilitychange', start, options)

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  start()

  return {
    destroy(): void {
      cancelAnimationFrame(frame)
      listeners.abort()
      observer.disconnect()
      ctx.clearRect(0, 0, bounds.width, bounds.height)
    },
  }
}
