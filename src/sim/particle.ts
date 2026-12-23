import type { PointerMode } from '../config.js'
import type { Effect, Range } from '../effects/types.js'

export interface Particle {
  x: number
  y: number
  /** Own velocity. */
  vx: number
  vy: number
  /** Velocity added by `attract` and `follow`. */
  ox: number
  oy: number
  /** Velocity added by `repel`, perpendicular to the direction of travel. */
  push: number
  /** Side of the pointer the particle is pushed to; 0 while out of reach. */
  side: -1 | 0 | 1
  size: number
  rotation: number
  spin: number
  flip: number
  phase: number
  alpha: number
  color: string
  variant: number
  /** Remaining frames; Infinity for ambient particles. */
  life: number
}

export interface Pointer {
  x: number
  y: number
  mode: PointerMode
  radius: number
  strength: number
}

export interface Bounds {
  width: number
  height: number
}

export type Random = () => number

const DAMPING = 0.92
/** Closer to the pointer's line of travel than this, a particle keeps the side it has. */
const DEAD_ZONE = 6
/** Pointer velocity above which leaving the screen is the pointer's doing. */
const PULLED = 0.05

export const between = ([min, max]: Range, random: Random) => min + random() * (max - min)

export function createParticle(effect: Effect, bounds: Bounds, random: Random): Particle {
  const speed = between(effect.speed, random)
  const angle = random() * Math.PI * 2
  let vx = effect.wind ? between(effect.wind, random) : 0
  let vy = effect.motion === 'rise' ? -speed : speed
  if (effect.motion === 'float' || effect.motion === 'burst') {
    vx = Math.cos(angle) * speed
    vy = Math.sin(angle) * speed
  }
  return {
    x: random() * bounds.width,
    y: random() * bounds.height,
    vx,
    vy,
    ox: 0,
    oy: 0,
    push: 0,
    side: 0,
    size: between(effect.size, random),
    rotation: effect.spin ? random() * Math.PI * 2 : 0,
    spin: (random() - 0.5) * 2 * (effect.spin ?? 0),
    flip: random() * Math.PI * 2,
    phase: random() * Math.PI * 2,
    alpha: between(effect.opacity ?? [1, 1], random),
    color: effect.colors[Math.floor(random() * effect.colors.length)] ?? '#ffffff',
    variant: random(),
    life: Infinity,
  }
}

/** How much of an effect fits a screen: fewer particles when it is small or a phone. */
export function screenFactor({ width, height }: Bounds, mobile: boolean): number {
  const area = (width * height) / (1280 * 720)
  return Math.min(1.5, Math.max(0.3, area)) * (mobile ? 0.6 : 1)
}

/** Keeps particles spread over the screen when its size changes. */
export function rescale(particles: readonly Particle[], from: Bounds, to: Bounds): void {
  if (!from.width || !from.height) return
  for (const p of particles) {
    p.x *= to.width / from.width
    p.y *= to.height / from.height
  }
}

/** Sparks of one explosion. */
export function createBurst(effect: Effect, bounds: Bounds, random: Random): Particle[] {
  const x = bounds.width * (0.1 + random() * 0.8)
  const y = bounds.height * (0.1 + random() * 0.45)
  const color = createParticle(effect, bounds, random).color
  return Array.from({ length: effect.count }, () => {
    const spark = createParticle(effect, bounds, random)
    // Square root spreads the sparks evenly over the disc.
    const scale = Math.sqrt(random())
    return { ...spark, x, y, vx: spark.vx * scale, vy: spark.vy * scale, color, life: 45 + random() * 40 }
  })
}

/** Unit vector perpendicular to the direction of travel. */
function normal(p: Particle, effect: Effect): [number, number] {
  // Falling and rising effects are only ever pushed horizontally, wind or not.
  if (effect.motion === 'fall' || effect.motion === 'rise') return [1, 0]
  const speed = Math.hypot(p.vx, p.vy)
  return speed < 0.001 ? [1, 0] : [-p.vy / speed, p.vx / speed]
}

function applyPointer(p: Particle, effect: Effect, pointer: Pointer | null, dt: number): void {
  if (!pointer || pointer.mode === 'none') {
    p.side = 0
    return
  }
  const dx = pointer.x - p.x
  const dy = pointer.y - p.y
  const distance = Math.hypot(dx, dy) || 1
  const k = pointer.strength * dt

  if (pointer.mode === 'follow') {
    const pull = Math.min(1, distance / pointer.radius) * 0.9 * k
    p.ox += (dx / distance) * pull
    p.oy += (dy / distance) * pull
    return
  }
  if (distance > pointer.radius) {
    p.side = 0
    return
  }
  const force = (1 - distance / pointer.radius) * k
  if (pointer.mode === 'attract') {
    p.ox += (dx / distance) * force * 1.1
    p.oy += (dy / distance) * force * 1.1
    return
  }
  const [nx, ny] = normal(p, effect)
  const offset = -(dx * nx + dy * ny)
  if (Math.abs(offset) > DEAD_ZONE) p.side = offset > 0 ? 1 : -1
  else if (p.side === 0) p.side = offset > 0 || (offset === 0 && p.variant >= 0.5) ? 1 : -1
  p.push += p.side * force * 1.8
}

/** Advances one particle by `dt` frames of 1/60 s. */
export function stepParticle(p: Particle, effect: Effect, pointer: Pointer | null, bounds: Bounds, dt: number): void {
  applyPointer(p, effect, pointer, dt)
  const damping = DAMPING ** dt
  p.push *= damping
  p.ox *= damping
  p.oy *= damping
  p.phase += 0.02 * dt
  p.rotation += p.spin * dt
  if (effect.tumble) p.flip += 0.08 * dt

  const temporary = p.life !== Infinity
  if (temporary) {
    const drag = 0.97 ** dt
    p.vx *= drag
    p.vy = p.vy * drag + 0.08 * dt
    p.life -= dt
  }
  const [nx, ny] = normal(p, effect)
  const sway = temporary ? 0 : Math.sin(p.phase) * (effect.sway ?? 0)
  p.x += (p.vx + p.ox + p.push * nx + sway) * dt
  p.y += (p.vy + p.oy + p.push * ny) * dt

  if (!temporary) {
    const margin = p.size * 3
    p.x = wrap(p.x, p.ox, bounds.width, margin)
    p.y = wrap(p.y, p.oy, bounds.height, margin)
  }
}

/**
 * Brings a particle that left the screen back on the opposite side. One that was
 * pulled out by the pointer stays at the edge, or it would fly across the page.
 */
function wrap(position: number, pull: number, length: number, margin: number): number {
  if (position < -margin) return pull < -PULLED ? -margin : length + margin
  if (position > length + margin) return pull > PULLED ? length + margin : -margin
  return position
}
