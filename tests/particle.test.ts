import { describe, expect, it } from 'vitest'

import { effects } from '../src/effects/index.js'
import {
  createBurst,
  createParticle,
  rescale,
  screenFactor,
  stepParticle,
  type Particle,
  type Pointer,
} from '../src/sim/particle.js'

const bounds = { width: 800, height: 600 }

/** Deterministic random numbers, so two runs create the same particles. */
function seeded(seed = 1) {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

const repel = (p: { x: number; y: number }): Pointer => ({ x: p.x, y: p.y, mode: 'repel', radius: 140, strength: 1 })

const vertical = Object.entries(effects).filter(([, e]) => e.motion === 'fall' || e.motion === 'rise')

describe('repel', () => {
  it.each(vertical)('keeps the vertical movement of %s unchanged', (_name, effect) => {
    const random = seeded()
    for (let i = 0; i < 50; i++) {
      const free = createParticle(effect, bounds, random)
      const pushed: Particle = { ...free }
      const pointer = repel({ x: free.x + 20, y: free.y + 30 })
      for (let frame = 0; frame < 90; frame++) {
        stepParticle(free, effect, null, bounds, 1)
        stepParticle(pushed, effect, pointer, bounds, 1)
        expect(pushed.vy).toBe(free.vy)
        expect(pushed.y).toBe(free.y)
        expect(pushed.oy).toBe(0)
      }
    }
  })

  const still = { ...effects.snow, sway: 0, wind: [0, 0] as const }
  const particle = (x: number): Particle => ({ ...createParticle(still, bounds, seeded()), x, y: 100 })

  it('pushes a particle to the side it is already on', () => {
    for (const [start, direction] of [
      [420, 1],
      [380, -1],
    ] as const) {
      const p = particle(start)
      stepParticle(p, still, repel({ x: 400, y: 130 }), bounds, 1)
      expect(Math.sign(p.x - start)).toBe(direction)
    }
  })

  it('picks one side for a particle right under the pointer and keeps it', () => {
    const p = particle(400)
    const sides = new Set<number>()
    for (let frame = 0; frame < 30; frame++) {
      // The pointer chases the particle and stays exactly under it.
      stepParticle(p, still, repel({ x: p.x, y: p.y + 40 }), bounds, 1)
      sides.add(p.side)
    }
    expect(sides.size).toBe(1)
    expect([...sides][0]).not.toBe(0)
  })

  it('fades out after the pointer is gone', () => {
    const p = particle(420)
    for (let frame = 0; frame < 10; frame++) stepParticle(p, still, repel({ x: 400, y: p.y }), bounds, 1)
    const speeds: number[] = []
    for (let frame = 0; frame < 100; frame++) {
      stepParticle(p, still, null, bounds, 1)
      speeds.push(p.push)
    }
    expect(speeds.every((speed, i) => i === 0 || speed < (speeds[i - 1] ?? 0))).toBe(true)
    expect(p.push).toBeLessThan(0.01)
    expect(p.side).toBe(0)
  })

  it('pushes a drifting particle at a right angle to its direction', () => {
    const free = createParticle(effects.stars, bounds, seeded(7))
    const pushed = { ...free }
    stepParticle(free, effects.stars, null, bounds, 1)
    stepParticle(pushed, effects.stars, repel({ x: pushed.x + 30, y: pushed.y }), bounds, 1)
    const dx = pushed.x - free.x
    const dy = pushed.y - free.y
    expect(Math.hypot(dx, dy)).toBeGreaterThan(0)
    expect(dx * free.vx + dy * free.vy).toBeCloseTo(0, 10)
  })
})

describe('attract and follow', () => {
  const effect = { ...effects.stars, speed: [0, 0] as const }
  const distanceAfter = (mode: Pointer['mode'], start: number) => {
    const p = { ...createParticle(effect, bounds, seeded()), x: 400 + start, y: 300 }
    for (let frame = 0; frame < 40; frame++) {
      stepParticle(p, effect, { x: 400, y: 300, mode, radius: 140, strength: 1 }, bounds, 1)
    }
    return Math.abs(p.x - 400)
  }

  it('attracts only within reach, follows from anywhere', () => {
    expect(distanceAfter('attract', 100)).toBeLessThan(100)
    expect(distanceAfter('attract', 300)).toBe(300)
    expect(distanceAfter('follow', 300)).toBeLessThan(300)
    expect(distanceAfter('none', 100)).toBe(100)
  })
})

describe('life cycle', () => {
  it('wraps ambient particles around the edges', () => {
    const effect = effects.snow
    const p = { ...createParticle(effect, bounds, seeded()), x: -100, y: 700 }
    stepParticle(p, effect, null, bounds, 1)
    expect(p.x).toBeGreaterThan(bounds.width)
    expect(p.y).toBeLessThan(0)
  })

  it('creates sparks that expire', () => {
    const sparks = createBurst(effects.fireworks, bounds, seeded())
    expect(sparks).toHaveLength(effects.fireworks.count)
    const [spark] = sparks
    if (!spark) throw new Error('no sparks')
    for (let frame = 0; frame < 100; frame++) stepParticle(spark, effects.fireworks, null, bounds, 1)
    expect(spark.life).toBeLessThan(0)
  })
})

describe('screen size', () => {
  it('uses fewer particles on phones and small screens, within limits', () => {
    const desktop = screenFactor({ width: 1280, height: 720 }, false)
    expect(desktop).toBe(1)
    expect(screenFactor({ width: 390, height: 800 }, true)).toBeLessThan(desktop / 2)
    expect(screenFactor({ width: 100, height: 100 }, false)).toBe(0.3)
    expect(screenFactor({ width: 5000, height: 3000 }, false)).toBe(1.5)
  })
})

describe('edges', () => {
  const particle = (x: number) => ({ ...createParticle(effects.stars, bounds, seeded()), x, y: 300 })

  it('keeps a particle pulled out by the pointer at the edge', () => {
    const p = { ...particle(-17), ox: -10, size: 5 }
    stepParticle(p, effects.stars, null, bounds, 1)
    expect(p.x).toBe(-15)
    const q = { ...particle(817), ox: 10, size: 5 }
    stepParticle(q, effects.stars, null, bounds, 1)
    expect(q.x).toBe(815)
  })

  it('keeps particles spread out when the screen changes size', () => {
    const p = particle(600)
    rescale([p], bounds, { width: 400, height: 900 })
    expect([p.x, p.y]).toEqual([300, 450])
    rescale([p], { width: 0, height: 0 }, bounds)
    expect([p.x, p.y]).toEqual([300, 450])
  })
})
